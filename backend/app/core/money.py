from __future__ import annotations

VND_SCALE = 100


def to_vnd(amount: int) -> int:
    return amount // VND_SCALE


def to_units(vnd_amount: int) -> int:
    return vnd_amount * VND_SCALE


def format_vnd(amount: int) -> str:
    return f"{amount // VND_SCALE:,}"
