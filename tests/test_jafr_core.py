import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from jafr.core import (  # noqa: E402
    bast_malfozi,
    dominant_element,
    extract_answer,
    kabir,
    madkhal,
    muakhkhar_sadr,
    nazira,
    sadr_muakhkhar,
    saghir_remainder,
    sum_kabir,
    takhlis,
    tokenize,
    wasit_remainder,
    wadi,
)


def test_tokenize_persian_and_arabic():
    assert tokenize("علی") == ["ع", "ل", "ی"]
    assert tokenize("گچپژ") == ["ک", "ج", "ب", "ز"]
    assert tokenize("أحمد") == ["ا", "ح", "م", "د"]


def test_kabir_table():
    assert kabir("ا") == 1
    assert kabir("ی") == 10
    assert kabir("ق") == 100
    assert kabir("غ") == 1000
    assert sum_kabir(tokenize("علی")) == 110


def test_madkhal_ali():
    mad = madkhal(tokenize("علی"))
    assert mad["kabir"] == 110
    assert mad["letter_count"] == 3
    # 110 % 9 = 2
    assert mad["saghir"] == 2
    # 110 % 12 = 2
    assert mad["wasit"] == 2


def test_saghir_wasit_letter():
    assert saghir_remainder("ی") == 1  # 10 % 9
    assert saghir_remainder("ط", zero_as_divisor=True) == 9
    assert wasit_remainder("ی") == 10
    assert wasit_remainder("س") == 0


def test_wadi():
    assert wadi("ا") == 1
    assert wadi("غ") == 28


def test_bast_and_takhlis():
    assert bast_malfozi(["م"]) == ["م", "ی", "م"]
    assert takhlis(["م", "ی", "م"]) == ["م", "ی"]


def test_sadr_muakhkhar():
    assert sadr_muakhkhar(list("ابجدهو")) == list("اوبهجد")
    assert muakhkhar_sadr(list("ابجدهو")) == list("واهبدج")


def test_nazira_asba():
    assert nazira("ا") == "س"
    assert nazira("س") == "ا"
    assert nazira("ن") == "غ"


def test_elemental_dominant():
    letters = tokenize("احمد")
    dom, bal = dominant_element(letters)
    assert set(bal.keys()) == {"fire", "air", "water", "earth"}
    assert dom in bal


def test_extract_answer_pipeline():
    result = extract_answer("آیا این کار خیر است")
    assert result.question_letters
    assert result.madakhil["kabir"] > 0
    assert result.asaas
    assert result.mizan_row
    assert result.mustahasala
    assert len(result.mustahasala) == len(result.mizan_row)
    assert result.steps
