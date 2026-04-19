from __future__ import annotations

from datetime import date
from typing import Literal

from pydantic import BaseModel, Field, model_validator


Priority = Literal["high", "medium", "low"]


class TimeWindow(BaseModel):
    date: date | None = None
    day_of_week: int | None = Field(default=None, ge=0, le=6)
    start_time: str
    end_time: str

    @model_validator(mode="after")
    def validate_scope(self) -> "TimeWindow":
        if self.date is None and self.day_of_week is None:
            raise ValueError("Either date or day_of_week must be provided")
        return self


class FacultyAvailabilityWindow(TimeWindow):
    faculty_id: str


class StudentAvailabilityWindow(TimeWindow):
    student_id: str


class ExistingAppointment(BaseModel):
    appointment_id: str
    faculty_id: str
    student_id: str
    date: date
    time_start: str
    time_end: str
    status: str = "confirmed"


class AppointmentRequest(BaseModel):
    request_id: str
    faculty_id: str
    student_id: str
    earliest_date: date
    latest_date: date
    duration_minutes: int = Field(default=30, gt=0)
    priority: Priority = "medium"
    preferred_dates: list[date] = Field(default_factory=list)
    topic: str | None = None
    notes: str | None = None


class AssignmentProposal(BaseModel):
    request_id: str
    faculty_id: str
    student_id: str
    date: date
    time_start: str
    time_end: str
    priority: Priority
    score: int
    explanation: str
    requires_teacher_confirmation: bool = True
    requires_student_confirmation: bool = True


class UnscheduledRequest(BaseModel):
    request_id: str
    faculty_id: str
    student_id: str
    priority: Priority
    reason: str


class ArrangeApprovedAppointmentsRequest(BaseModel):
    planning_start_date: date
    planning_end_date: date
    slot_minutes: int = Field(default=30, gt=0)
    approved_requests: list[AppointmentRequest]
    faculty_availability: list[FacultyAvailabilityWindow]
    student_availability: list[StudentAvailabilityWindow] = Field(default_factory=list)
    existing_appointments: list[ExistingAppointment] = Field(default_factory=list)


class ArrangeApprovedAppointmentsResponse(BaseModel):
    proposals: list[AssignmentProposal]
    unscheduled: list[UnscheduledRequest]


class CancelledAppointment(BaseModel):
    appointment_id: str
    faculty_id: str
    student_id: str
    cancelled_date: date
    cancelled_time_start: str
    cancelled_time_end: str
    priority: Priority = "medium"


class ReassignmentSuggestion(BaseModel):
    faculty_id: str
    student_id: str
    date: date
    time_start: str
    time_end: str
    priority: Priority
    explanation: str
    requires_teacher_confirmation: bool = True
    requires_student_confirmation: bool = True


class ReassignCancelledAppointmentRequest(BaseModel):
    cancelled_appointment: CancelledAppointment
    faculty_availability: list[FacultyAvailabilityWindow]
    student_availability: list[StudentAvailabilityWindow] = Field(default_factory=list)
    existing_appointments: list[ExistingAppointment] = Field(default_factory=list)
    search_horizon_days: int = Field(default=30, gt=0, le=120)
    slot_minutes: int = Field(default=30, gt=0)
    max_suggestions: int = Field(default=3, gt=0, le=10)


class ReassignCancelledAppointmentResponse(BaseModel):
    suggestions: list[ReassignmentSuggestion]
