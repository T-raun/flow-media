import re

URL_PATTERN = re.compile(r'https?://[^\s)\]"\']+')
MARKDOWN_IMAGE_PATTERN = re.compile(r'!\[[^\]]*\]\((https?://[^)\s]+)\)')


def extract_first_url(text: str) -> str:
    markdown_match = MARKDOWN_IMAGE_PATTERN.search(text)
    if markdown_match:
        return markdown_match.group(1)

    raw_match = URL_PATTERN.search(text)
    if raw_match:
        return raw_match.group(0)

    return ''
