"""Input contracts shared by API, sample account data and persisted records."""

import re
from typing import Annotated, Literal, Self

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    StringConstraints,
    field_validator,
    model_validator,
)

Label = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=120)
]
Labels = Annotated[list[Label], Field(max_length=120)]
Money = Annotated[int, Field(ge=0, le=10_000_000_000)]
Count = Annotated[int, Field(ge=0, le=1_000_000)]
Text = Annotated[str, StringConstraints(max_length=200)]
LongText = Annotated[str, StringConstraints(max_length=20000)]


class Form(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False, strict=True)

    @field_validator("*")
    @classmethod
    def readable(cls, value):
        entries = value if isinstance(value, list) else [value]
        for item in entries:
            if isinstance(item, str) and re.search(
                r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]", item
            ):
                raise ValueError("Văn bản chứa ký tự điều khiển không hợp lệ.")
        return list(dict.fromkeys(value)) if isinstance(value, list) else value


class Login(Form):
    email: str = Field(pattern=r"^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$", max_length=254)
    password: str = Field(min_length=10, max_length=128)


class Registration(Login):
    role: Literal["worker", "student", "school", "employer"]
    name: Label


class Approval(Form):
    verified: bool


class Organization(Form):
    registration: Label
    area: Label
    domain: str = Field(
        max_length=150,
        pattern=r"(?i)^[a-z0-9](?:[-a-z0-9]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[-a-z0-9]{0,61}[a-z0-9])?)+\z",
    )


class Profile(Form):
    education: Text = ""
    occupation: Text = ""
    experience: LongText = ""
    skills: Labels = []
    certificates: Labels = []
    salary: Money = 0
    area: Text = ""
    availability: Text = ""
    budget: Money = 0
    interests: LongText = ""
    completed: Labels = []
    target: Text = ""


class MatchInput(Form):
    rejected: Labels = []
    profile: Profile
    target: Text | None = None
    mode: Literal["cost", "time", "reuse"] = "cost"
    demo: bool = False


class Content(Form):
    text: LongText


class ShieldInput(Form):
    text: LongText = ""
    url: str = Field(default="", max_length=2048)


class Job(Form):
    title: Label
    sector: Label
    area: Label
    salary: Money
    education: Label
    required: Labels = Field(min_length=1)
    preferred: Labels = []
    certificates: Labels = []
    demand: int = Field(ge=1, le=1_000_000)
    deadline: Label
    internship: bool = False
    hired: Count = 0

    @model_validator(mode="after")
    def valid_hires(self) -> Self:
        if self.hired > self.demand:
            raise ValueError("Số đã tuyển vượt nhu cầu.")
        return self


class Course(Form):
    title: Label
    area: Label
    skills: Labels = Field(min_length=1)
    prerequisites: Labels = []
    certificates: Labels = []
    cost: Money
    weeks: int = Field(ge=1, le=520)
    capacity: int = Field(ge=1, le=1_000_000)
    schedule: Label
    major: Text = ""
    enrolled: Count = 0
    graduates: Count = 0
    employed: Count = 0

    @model_validator(mode="after")
    def valid_counts(self) -> Self:
        if not self.employed <= self.graduates <= self.enrolled <= self.capacity:
            raise ValueError(
                "Cần bảo đảm số có việc ≤ tốt nghiệp ≤ ghi danh ≤ sức chứa."
            )
        return self


class TrainingOrder(Form):
    title: Label
    skills: Labels = Field(min_length=1)
    demand: int = Field(ge=1, le=1_000_000)
