from pathlib import Path

import pytest

from bridge.workbench.sources import _reflow_pdf_lines, pdf_pages

DJI = Path(__file__).resolve().parents[3] / "product_materials" / "DJI_Osmo_Action_5_Pro"

FILLER = "这是一行用来撑满版面宽度的正文内容，模拟官方手册里排版到右边距才折行的长句子。"


def test_wrapped_chinese_sentence_is_rejoined():
    text = "\n".join([
        FILLER,
        "产品裸机防水深度最大为 20 米。推荐配合 Osmo Action 60 米防水壳使用，防水深度最大为",
        "60 米。",
        FILLER,
    ])
    assert "防水深度最大为60 米。" in _reflow_pdf_lines(text)


@pytest.mark.parametrize("next_line", ["5.2 入水使用注意事项", "• 一个视频素材中最多可以添加 6 个镜头。", "2. 更新手机的网络设置", "（1）开机", "第三章 安全须知"])
def test_new_block_is_not_merged(next_line):
    text = "\n".join([FILLER, FILLER.rstrip("。"), next_line, FILLER])
    assert next_line in _reflow_pdf_lines(text).split("\n")


def test_short_spec_lines_and_headings_stay_separate():
    text = "\n".join([FILLER, "电压", "3.6 V", "工作环境温度", "-20℃至 45℃", FILLER])
    assert _reflow_pdf_lines(text).split("\n")[1:5] == ["电压", "3.6 V", "工作环境温度", "-20℃至 45℃"]


def test_latin_words_keep_a_space_when_rejoined():
    long_line = "The device described above meets the essential requirements of the directive for"
    text = "\n".join([long_line, "electromagnetic compatibility (2014/30/EU).", long_line + "."])
    assert "directive for electromagnetic" in _reflow_pdf_lines(text)


def test_real_dji_manual_has_no_mid_sentence_breaks():
    pdf = next(DJI.glob("*用户手册*.pdf"))
    text = "\n".join(body for _, body in pdf_pages(pdf.read_bytes()))
    for sentence in ("防水深度最大为60 米。", "生成的超级慢动作视频均为 1080p 格式。", "进行音频相关参数的设置。"):
        assert sentence in text
