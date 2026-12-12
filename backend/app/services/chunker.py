
def create_chunks(
    pages: list[dict],
    chunk_size: int = 800,
    chunk_overlap: int = 150
) -> list[dict]:

    if chunk_size <= 0:
        raise ValueError("Chunk size must be positive")

    if chunk_overlap < 0 or chunk_overlap >= chunk_size:
        raise ValueError(
            "Overlap must be non-negative and smaller than chunk size"
        )

    chunks = []
    chunk_id = 0

    for page_data in pages:

        text = page_data["text"].strip()

        if not text:
            continue

        start = 0

        while start < len(text):

            end = min(start + chunk_size, len(text))

            # Avoid splitting words when possible
            if end < len(text):
                boundary = text.rfind(" ", start, end)

                if boundary > start:
                    end = boundary

            chunk_text = text[start:end].strip()

            if chunk_text:
                chunks.append({
                    "chunk_id": chunk_id,
                    "text": chunk_text,
                    "page": page_data.get("page"),
                    "paragraph": page_data.get("paragraph"),
                })

                chunk_id += 1

            if end >= len(text):
                break

            start = end - chunk_overlap

    return chunks
