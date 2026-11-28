from datetime import datetime
from uuid import UUID
from typing import Generic, TypeVar

from pydantic import BaseModel, ConfigDict

from app.schemas.workspace import WorkspaceResponse


class Metric(BaseModel):
    value: float | None
    previous: float | None


class ChartPoint(BaseModel):
    label: str
    value: float


class ProjectSummary(BaseModel):
    id: UUID
    name: str
    url: str
    environment: str
    verification: str
    latest_status: str
    last_activity: datetime | None
    href: str


class TestRunSummary(BaseModel):
    id: UUID
    project: str
    status: str
    type: str
    started_at: datetime
    duration: str
    passed: int
    failed: int


class BugSummary(BaseModel):
    id: UUID
    title: str
    project: str
    severity: str
    status: str
    detected_at: datetime


class OverviewResponse(BaseModel):
    workspace: WorkspaceResponse | None
    metrics: dict[str, Metric]
    series: dict[str, list[ChartPoint]]
    projects: list[ProjectSummary]
    test_runs: list[TestRunSummary]
    bugs: list[BugSummary]


class ActivityRecord(BaseModel):
    id: UUID
    event_type: str
    resource_type: str
    resource_id: UUID
    actor: str | None
    actor_user_id: UUID | None
    created_at: datetime
    metadata: dict


Item = TypeVar("Item")


class PageResponse(BaseModel, Generic[Item]):
    items: list[Item]
    page: int
    has_more: bool


class NotificationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    workspace_id: UUID | None
    type: str
    title: str
    message: str
    action_url: str | None
    read_at: datetime | None
    created_at: datetime
