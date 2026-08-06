"""
Jafr-Mizan core engine — MVP rules for App-fal.

Implements the main programmable operations needed to extract a simple
Mustahasala-style answer with Mizan (صدر/مؤخر + elemental balance).
"""

from __future__ import annotations

import json
from dataclasses import dataclass, field
from pathlib import Path
from typing import Dict, List, Literal, Optional, Sequence, Tuple

DATA_PATH = Path(__file__).resolve().parents[2] / "data" / "jafr_core.json"


def load_tables(path: Path = DATA_PATH) -> dict:
    with path.open(encoding="utf-8") as f:
        return json.load(f)


TABLES = load_tables()
ABJAD = TABLES["letters_abjad"]
CH_TO_KABIR = {row["ch"]: row["kabir"] for row in ABJAD}
CH_TO_WADI = {row["ch"]: row["wadi"] for row in ABJAD}
WADI_TO_CH = {row["wadi"]: row["ch"] for row in ABJAD}
KABIR_SORTED = sorted(ABJAD, key=lambda r: r["kabir"], reverse=True)
CIRCLES = TABLES["circles"]
NAZIRA = TABLES["nazira_asba"]
MALFOZI = TABLES["malfozi"]
ELEMENTS = TABLES["elements"]
EXT = TABLES["persian_extensions"]


Element = Literal["fire", "air", "water", "earth"]


def normalize_char(ch: str) -> str:
    ch = EXT.get(ch, ch)
    return ch


def tokenize(text: str, keep_spaces: bool = False) -> List[str]:
    """Normalize Arabic/Persian text into abjad letters."""
    out: List[str] = []
    for raw in text:
        if raw.isspace():
            if keep_spaces:
                out.append(" ")
            continue
        # strip common tashkeel
        if "\u064B" <= raw <= "\u0652" or raw in "\u0670\u0640":
            continue
        ch = normalize_char(raw)
        if not ch:
            continue
        if ch in CH_TO_KABIR:
            out.append(ch)
    return out


def kabir(ch: str) -> int:
    return CH_TO_KABIR[ch]


def wadi(ch: str) -> int:
    return CH_TO_WADI[ch]


def saghir_remainder(ch: str, zero_as_divisor: bool = True) -> int:
    """Popular saghir: kabir % 9 (0 -> 9 if zero_as_divisor else 0)."""
    r = kabir(ch) % 9
    if r == 0:
        return 9 if zero_as_divisor else 0
    return r


def wasit_remainder(ch: str, zero_as_divisor: bool = False) -> int:
    """Popular wasit: kabir % 12 (common tables keep 0 as 0)."""
    r = kabir(ch) % 12
    if r == 0:
        return 12 if zero_as_divisor else 0
    return r


def saghir_wadi_style(ch: str) -> int:
    """Encyclopedia style: abjad position 1..28."""
    return wadi(ch)


def wasit_groups_of_nine(ch: str) -> int:
    """Encyclopedia style: within each 9-letter abjad block, value 1..9."""
    idx = wadi(ch) - 1
    return (idx % 9) + 1


def sum_kabir(letters: Sequence[str]) -> int:
    return sum(kabir(ch) for ch in letters)


def sum_points(letters: Sequence[str]) -> int:
    """Count dotted letters (natiq) as a simple proxy for نقاط."""
    dotted = set(TABLES["natiq_dotted"])
    return sum(1 for ch in letters if ch in dotted)


def madkhal(
    letters: Sequence[str],
    *,
    zero_as_nine: bool = True,
) -> Dict[str, int]:
    """Compute common madakhil from a letter row."""
    k = sum_kabir(letters)
    # popular formulas on total:
    saghir_total = k % 9
    if saghir_total == 0 and zero_as_nine:
        saghir_total = 9
    wasit_total = k % 12
    asghar = ((k - 1) % 9) + 1 if k else 0
    return {
        "kabir": k,
        "wasit": wasit_total,
        "saghir": saghir_total,
        "asghar": asghar,
        "letter_count": len(letters),
        "points": sum_points(letters),
    }


def element_of(ch: str) -> Element:
    for name, group in ELEMENTS.items():
        if ch in group:
            return name  # type: ignore[return-value]
    raise KeyError(ch)


def elemental_balance(letters: Sequence[str]) -> Dict[str, Dict[str, int]]:
    """Mizan of elements: letter counts and kabir sums."""
    result = {
        name: {"count": 0, "kabir": 0, "mizan_mod28": 0} for name in ELEMENTS
    }
    for ch in letters:
        el = element_of(ch)
        result[el]["count"] += 1
        result[el]["kabir"] += kabir(ch)
    for name in result:
        result[name]["mizan_mod28"] = result[name]["kabir"] % 28
    return result


def dominant_element(letters: Sequence[str]) -> Tuple[Element, Dict[str, Dict[str, int]]]:
    bal = elemental_balance(letters)
    # prefer kabir sum, break ties by count
    best = max(
        bal.items(),
        key=lambda kv: (kv[1]["kabir"], kv[1]["count"]),
    )[0]
    return best, bal  # type: ignore[return-value]


def nature_by_mod4(total_kabir: int) -> Element:
    """Simplified popular rule: total % 4 -> nature."""
    key = str(total_kabir % 4)
    return TABLES["element_from_mod4"][key]  # type: ignore[return-value]


def bast_malfozi(letters: Sequence[str]) -> List[str]:
    out: List[str] = []
    for ch in letters:
        out.extend(MALFOZI[ch])
    return out


def takhlis(letters: Sequence[str]) -> List[str]:
    """Remove repeated letters, keep first occurrence order."""
    seen = set()
    out: List[str] = []
    for ch in letters:
        if ch not in seen:
            seen.add(ch)
            out.append(ch)
    return out


def nazira(ch: str, table: Optional[Dict[str, str]] = None) -> str:
    table = table or NAZIRA
    return table[ch]


def nazira_row(letters: Sequence[str], table: Optional[Dict[str, str]] = None) -> List[str]:
    return [nazira(ch, table) for ch in letters]


def sadr_muakhkhar(letters: Sequence[str]) -> List[str]:
    """صدر و مؤخر: first, last, first, last, ..."""
    chars = list(letters)
    out: List[str] = []
    left, right = 0, len(chars) - 1
    take_left = True
    while left <= right:
        if take_left:
            out.append(chars[left])
            left += 1
        else:
            out.append(chars[right])
            right -= 1
        take_left = not take_left
    return out


def muakhkhar_sadr(letters: Sequence[str]) -> List[str]:
    """مؤخر و صدر / غریزه: last, first, last, first, ..."""
    chars = list(letters)
    out: List[str] = []
    left, right = 0, len(chars) - 1
    take_right = True
    while left <= right:
        if take_right:
            out.append(chars[right])
            right -= 1
        else:
            out.append(chars[left])
            left += 1
        take_right = not take_right
    return out


def taksir_until_ziman(
    letters: Sequence[str],
    mode: Literal["sadr_muakhkhar", "muakhkhar_sadr"] = "sadr_muakhkhar",
    max_rows: int = 64,
) -> List[List[str]]:
    """
    Repeat sadr/muakhkhar until the original row returns (رجوع زمام).
    Includes the seed row as row 0.
    """
    op = sadr_muakhkhar if mode == "sadr_muakhkhar" else muakhkhar_sadr
    seed = list(letters)
    rows = [seed]
    current = seed
    for _ in range(max_rows):
        current = op(current)
        rows.append(current)
        if current == seed:
            break
    return rows


def circle_shift(ch: str, steps: int = 1, circle_name: str = "abjad") -> str:
    circle = CIRCLES[circle_name]
    idx = circle.index(ch)
    return circle[(idx + steps) % len(circle)]


def tarfi_harfi(letters: Sequence[str], steps: int = 1) -> List[str]:
    return [circle_shift(ch, steps, "abjad") for ch in letters]


def istintaq_kabir(n: int, modern: bool = True) -> List[str]:
    """
    Convert a number to abjad letters.
    modern=True writes thousands after غ (e.g. 30003 -> ج غ ل style handling).
    """
    if n <= 0:
        return []
    parts: List[str] = []
    remaining = n
    thousands = remaining // 1000
    remaining %= 1000
    thousand_letters = ["غ"] * thousands if thousands else []

    # greedy for remainder with values < 1000, then ones/tens/hundreds
    temp = remaining
    chunk: List[str] = []
    for row in KABIR_SORTED:
        val = row["kabir"]
        if val >= 1000:
            continue
        while temp >= val:
            chunk.append(row["ch"])
            temp -= val
    if modern:
        # put non-thousand first for values that mix badly in old method;
        # for pure thousands, just غ letters.
        if remaining == 0:
            return thousand_letters
        # common modern display: units/tens/hundreds then thousands marker letters
        return chunk + thousand_letters
    return thousand_letters + chunk


def letter_from_wadi(n: int) -> str:
    n = ((n - 1) % 28) + 1
    return WADI_TO_CH[n]


def measure_with_mizan(
    ch: str,
    next_ch: Optional[str],
    element_mizan: Dict[str, Dict[str, int]],
) -> str:
    """
    One practical Mustahasala measurement pattern found in teaching notes:
    wadi(ch) * wadi(next) , mod 28, adjust if overflow, add wadi(ch),
    subtract elemental mizan of ch's element, map back to letter.
    """
    a = wadi(ch)
    b = wadi(next_ch) if next_ch else a
    product = a * b
    mod = product % 28
    if product > 28:
        mod = (mod - 1) % 28
    if mod == 0:
        mod = 28
    value = mod + a
    el = element_of(ch)
    value -= element_mizan[el]["mizan_mod28"]
    # normalize into 1..28
    value = ((value - 1) % 28) + 1
    return letter_from_wadi(value)


def mustahasala_row(
    prepared: Sequence[str],
    element_mizan: Dict[str, Dict[str, int]],
) -> List[str]:
    out: List[str] = []
    for i, ch in enumerate(prepared):
        nxt = prepared[i + 1] if i + 1 < len(prepared) else None
        out.append(measure_with_mizan(ch, nxt, element_mizan))
    return out


@dataclass
class JafrResult:
    question_letters: List[str]
    madakhil: Dict[str, int]
    asaas: List[str]
    nazira: List[str]
    mizan_row: List[str]
    elemental: Dict[str, Dict[str, int]]
    dominant: Element
    nature_mod4: Element
    mustahasala: List[str]
    spoken_candidates: List[str] = field(default_factory=list)
    steps: List[str] = field(default_factory=list)


def extract_answer(
    question: str,
    *,
    use_takhlis: bool = True,
    mizan_mode: Literal["sadr_muakhkhar", "muakhkhar_sadr"] = "muakhkhar_sadr",
    tarfi_times: int = 0,
) -> JafrResult:
    """
    MVP pipeline for Jafr answer with Mizan:

    سؤال → حروف → مداخل → بسط ملفوظی → تخلیص →
    نظیره → میزان(صدر/مؤخر) → مستحصله → نظیره نهایی
    """
    steps: List[str] = []
    q_letters = tokenize(question)
    steps.append(f"tokenizeize: {''.join(q_letters)}")

    mad = madkhal(q_letters)
    steps.append(f"madakhil: {mad}")

    asaas = bast_malfozi(q_letters)
    steps.append(f"bast_malfozi: {''.join(asaas)}")
    if use_takhlis:
        asaas = takhlis(asaas)
        steps.append(f"takhlis: {''.join(asaas)}")

    naz = nazira_row(asaas)
    steps.append(f"nazira: {''.join(naz)}")

    # Mizan as row reordering
    if mizan_mode == "sadr_muakhkhar":
        mizan_row = sadr_muakhkhar(naz)
    else:
        mizan_row = muakhkhar_sadr(naz)
    steps.append(f"mizan[{mizan_mode}]: {''.join(mizan_row)}")

    dominant, elemental = dominant_element(mizan_row)
    steps.append(f"dominant_element: {dominant}")

    must = mustahasala_row(mizan_row, elemental)
    if tarfi_times:
        must = tarfi_harfi(must, tarfi_times)
    steps.append(f"mustahasala: {''.join(must)}")

    spoken = nazira_row(must)
    steps.append(f"final_nazira: {''.join(spoken)}")

    return JafrResult(
        question_letters=q_letters,
        madakhil=mad,
        asaas=asaas,
        nazira=naz,
        mizan_row=mizan_row,
        elemental=elemental,
        dominant=dominant,
        nature_mod4=nature_by_mod4(mad["kabir"]),
        mustahasala=must,
        spoken_candidates=spoken,
        steps=steps,
    )


def format_result(result: JafrResult) -> str:
    lines = [
        "=== Jafr-Mizan MVP ===",
        f"letters: {''.join(result.question_letters)}",
        f"madkhal_kabir: {result.madakhil['kabir']}",
        f"madkhal_wasit: {result.madakhil['wasit']}",
        f"madkhal_saghir: {result.madakhil['saghir']}",
        f"asaas: {''.join(result.asaas)}",
        f"nazira: {''.join(result.nazira)}",
        f"mizan_row: {''.join(result.mizan_row)}",
        f"dominant: {result.dominant}",
        f"nature_mod4: {result.nature_mod4}",
        f"mustahasala: {''.join(result.mustahasala)}",
        f"spoken: {''.join(result.spoken_candidates)}",
        "",
        "steps:",
        *result.steps,
    ]
    return "\n".join(lines)


def main(argv: Optional[Sequence[str]] = None) -> None:
    import sys

    args = list(sys.argv[1:] if argv is None else argv)
    q = " ".join(args) if args else "آیا این کار خیر است"
    print(format_result(extract_answer(q)))


if __name__ == "__main__":
    main()
