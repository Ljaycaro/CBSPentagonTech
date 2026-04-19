from fastapi import FastAPI

from .models import (
    ArrangeApprovedAppointmentsRequest,
    ArrangeApprovedAppointmentsResponse,
    ReassignCancelledAppointmentRequest,
    ReassignCancelledAppointmentResponse,
)
from .solver import arrange_approved_appointments, reassign_cancelled_appointment


app = FastAPI(
    title="Constraint Scheduler Service",
    version="1.0.0",
    description="Constraint-based appointment arrangement and smart reassignment service.",
)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/schedule/arrange-approved-appointments", response_model=ArrangeApprovedAppointmentsResponse)
def arrange(payload: ArrangeApprovedAppointmentsRequest) -> ArrangeApprovedAppointmentsResponse:
    return arrange_approved_appointments(payload)


@app.post("/schedule/reassign-cancelled-appointment", response_model=ReassignCancelledAppointmentResponse)
def reassign(payload: ReassignCancelledAppointmentRequest) -> ReassignCancelledAppointmentResponse:
    return reassign_cancelled_appointment(payload)
