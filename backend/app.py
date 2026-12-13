"""Backend API for the Personal Carbon and Electricity Footprint Estimator."""
#this is still under development and not yet ready for production use. It is intended to be used as a backend for the frontend application, but it can also be used as a standalone API.
from __future__ import annotations

import json
import math
import os
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Any
from urllib.parse import urlparse


DEFAULT_TARIFF = float(os.getenv("ELECTRICITY_TARIFF", "8.0"))
DEFAULT_EMISSION_FACTOR = float(
    os.getenv("GRID_EMISSION_FACTOR", "0.716")
)  # kg CO2 per kWh
MAX_BODY_BYTES = 100_000


class APIError(ValueError):
    """An error caused by invalid client input."""


def _number(
    value: Any,
    field: str,
    *,
    minimum: float = 0,
    maximum: float | None = None,
) -> float:
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise APIError(f"{field} must be a number")

    number = float(value)
    if not math.isfinite(number):
        raise APIError(f"{field} must be a finite number")
    if number < minimum or (maximum is not None and number > maximum):
        if maximum is None:
            raise APIError(f"{field} must be at least {minimum}")
        raise APIError(f"{field} must be between {minimum} and {maximum}")
    return number


def calculate_appliances(
    appliances: Any,
    tariff: float,
    emission_factor: float,
) -> dict[str, Any]:
    if not isinstance(appliances, list) or not appliances:
        raise APIError("appliances must be a non-empty list")

    results: list[dict[str, Any]] = []
    total_kwh = 0.0

    for index, appliance in enumerate(appliances):
        prefix = f"appliances[{index}]"
        if not isinstance(appliance, dict):
            raise APIError(f"{prefix} must be an object")

        name = appliance.get("name", f"Appliance {index + 1}")
        if not isinstance(name, str) or not name.strip():
            raise APIError(f"{prefix}.name must be a non-empty string")

        watts = _number(
            appliance.get("watts", appliance.get("power")),
            f"{prefix}.power",
            minimum=0.01,
            maximum=10_000,
        )
        quantity = _number(
            appliance.get("quantity", appliance.get("qty", 1)),
            f"{prefix}.quantity",
            minimum=1,
            maximum=100,
        )
        if not quantity.is_integer():
            raise APIError(f"{prefix}.quantity must be a whole number")
        hours = _number(
            appliance.get("hours", appliance.get("hours_per_day")),
            f"{prefix}.hours",
            minimum=0.01,
            maximum=24,
        )
        days = _number(
            appliance.get("days", appliance.get("days_per_month", 30)),
            f"{prefix}.days",
            minimum=1,
            maximum=31,
        )
        if not days.is_integer():
            raise APIError(f"{prefix}.days must be a whole number")
        monthly_kwh = watts * quantity * hours * days / 1000
        monthly_cost = monthly_kwh * tariff
        emissions = monthly_kwh * emission_factor

        results.append(
            {
                "name": name.strip(),
                "watts": watts,
                "quantity": quantity,
                "hours_per_day": hours,
                "days_per_month": days,
                "monthly_kwh": round(monthly_kwh, 3),
                "monthly_cost": round(monthly_cost, 2),
                "monthly_co2_kg": round(emissions, 3),
            }
        )
        total_kwh += monthly_kwh

    total_cost = total_kwh * tariff
    total_emissions = total_kwh * emission_factor
    return {
        "appliances": results,
        "totals": {
            "monthly_kwh": round(total_kwh, 3),
            "monthly_cost": round(total_cost, 2),
            "monthly_co2_kg": round(total_emissions, 3),
        },
        "assumptions": {
            "electricity_tariff": tariff,
            "grid_emission_factor": emission_factor,
        },
        "recommendations": build_recommendations(results, total_kwh),
    }


def build_recommendations(
    appliances: list[dict[str, Any]],
    total_kwh: float,
) -> list[str]:
    recommendations: list[str] = []
    if appliances:
        largest = max(appliances, key=lambda item: item["monthly_kwh"])
        recommendations.append(
            f"Review {largest['name']} first; it is your largest energy user "
            f"at {largest['monthly_kwh']} kWh per month."
        )

    if total_kwh > 300:
        recommendations.append(
            "Your estimated usage is high. Consider efficient appliances and "
            "reducing unnecessary runtime."
        )
    recommendations.append(
        "Turn off appliances at the wall when they are not in use."
    )
    recommendations.append(
        "Use high-energy appliances during off-peak periods when your tariff "
        "offers lower rates."
    )
    return recommendations


def analyze_bill(
    payload: dict[str, Any],
    tariff: float,
    emission_factor: float,
) -> dict[str, Any]:
    if "monthly_kwh" in payload or "units" in payload:
        monthly_kwh = _number(
            payload.get("monthly_kwh", payload.get("units")),
            "monthly_kwh",
            minimum=0,
            maximum=100_000,
        )
    elif "bill_amount" in payload or "amount" in payload:
        bill_amount = _number(
            payload.get("bill_amount", payload.get("amount")),
            "bill_amount",
            minimum=0,
            maximum=10_000_000,
        )
        if tariff <= 0:
            raise APIError("tariff must be greater than zero when using bill_amount")
        monthly_kwh = bill_amount / tariff
    else:
        raise APIError("provide either monthly_kwh or bill_amount")

    bill_amount: float | None = None
    if "bill_amount" in payload or "amount" in payload:
        bill_amount = _number(
            payload.get("bill_amount", payload.get("amount")),
            "bill_amount",
            minimum=0,
            maximum=10_000_000,
        )

    result = {
        "totals": {
            "monthly_kwh": round(monthly_kwh, 3),
            "monthly_cost": round(monthly_kwh * tariff, 2),
            "monthly_co2_kg": round(monthly_kwh * emission_factor, 3),
        },
        "assumptions": {
            "electricity_tariff": tariff,
            "grid_emission_factor": emission_factor,
        },
        "recommendations": build_recommendations([], monthly_kwh),
    }
    if bill_amount is not None:
        result["bill"] = {
            "amount": round(bill_amount, 2),
            "average_rate_per_kwh": (
                round(bill_amount / monthly_kwh, 2) if monthly_kwh > 0 else None
            ),
        }
    return result


class RequestHandler(BaseHTTPRequestHandler):
    server_version = "CarbonFootprintAPI/1.1"

    def _send_json(
        self,
        status: HTTPStatus,
        payload: dict[str, Any],
    ) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.end_headers()
        self.wfile.write(body)

    def _read_json(self) -> dict[str, Any]:
        content_length = self.headers.get("Content-Length")
        if content_length is None:
            raise APIError("Content-Length is required")
        try:
            length = int(content_length)
        except ValueError as error:
            raise APIError("Content-Length must be an integer") from error
        if length <= 0 or length > MAX_BODY_BYTES:
            raise APIError(
                f"request body must be between 1 and {MAX_BODY_BYTES} bytes"
            )

        try:
            payload = json.loads(self.rfile.read(length))
        except (json.JSONDecodeError, UnicodeDecodeError) as error:
            raise APIError("request body must be valid JSON") from error
        if not isinstance(payload, dict):
            raise APIError("request body must be a JSON object")
        return payload

    def _settings(self, payload: dict[str, Any]) -> tuple[float, float]:
        tariff = _number(
            payload.get("tariff", DEFAULT_TARIFF),
            "tariff",
            minimum=0,
            maximum=1_000,
        )
        emission_factor = _number(
            payload.get("emission_factor", DEFAULT_EMISSION_FACTOR),
            "emission_factor",
            minimum=0,
            maximum=10,
        )
        return tariff, emission_factor

    def do_OPTIONS(self) -> None:
        self.send_response(HTTPStatus.NO_CONTENT)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_GET(self) -> None:
        path = urlparse(self.path).path
        if path in ("/health", "/api/health"):
            self._send_json(
                HTTPStatus.OK,
                {"status": "ok", "service": "carbon-footprint-api"},
            )
            return
        if path == "/":
            self._send_json(
                HTTPStatus.OK,
                {
                    "name": "Personal Carbon and Electricity Footprint Estimator",
                    "endpoints": {
                        "GET /health": "API health check",
                        "GET /api/health": "API health check",
                        "POST /api/calculate": "Calculate appliance usage",
                        "POST /api/analyze-bill": "Analyze monthly usage or bill",
                        "POST /api/analyze": "Calculate appliances or analyze a bill",
                    },
                },
            )
            return
        self._send_json(
            HTTPStatus.NOT_FOUND,
            {"error": "endpoint not found"},
        )

    def do_POST(self) -> None:
        path = urlparse(self.path).path
        try:
            payload = self._read_json()
            tariff, emission_factor = self._settings(payload)
            if path == "/api/calculate":
                result = calculate_appliances(
                    payload.get("appliances"),
                    tariff,
                    emission_factor,
                )
            elif path == "/api/analyze-bill":
                result = analyze_bill(payload, tariff, emission_factor)
            elif path == "/api/analyze":
                if "appliances" in payload:
                    result = calculate_appliances(
                        payload.get("appliances"),
                        tariff,
                        emission_factor,
                    )
                else:
                    result = analyze_bill(payload, tariff, emission_factor)
            else:
                self._send_json(
                    HTTPStatus.NOT_FOUND,
                    {"error": "endpoint not found"},
                )
                return

            self._send_json(HTTPStatus.OK, result)
        except APIError as error:
            self._send_json(
                HTTPStatus.BAD_REQUEST,
                {"error": str(error)},
            )

    def log_message(self, format: str, *args: Any) -> None:
        print(f"{self.address_string()} - {format % args}")


def run() -> None:
    host = os.getenv("HOST", "127.0.0.1")
    port = int(os.getenv("PORT", "5000"))
    server = ThreadingHTTPServer((host, port), RequestHandler)
    print(f"Carbon footprint API listening on http://{host}:{port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping server")
    finally:
        server.server_close()


if __name__ == "__main__":
    run()