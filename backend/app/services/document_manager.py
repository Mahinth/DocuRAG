
import json
from pathlib import Path


class DocumentManager:

    def __init__(self):
        self.upload_dir = Path("data/uploads")
        self.metadata_file = Path("data/documents.json")

        self.upload_dir.mkdir(parents=True, exist_ok=True)

        if not self.metadata_file.exists():
            self.metadata_file.write_text(
                "[]",
                encoding="utf-8"
            )

    def _read_documents(self):

        return json.loads(
            self.metadata_file.read_text(encoding="utf-8")
        )

    def _save_documents(self, documents):

        self.metadata_file.write_text(
            json.dumps(documents, indent=4),
            encoding="utf-8"
        )

    def add_document(self, document):

        documents = self._read_documents()
        documents.append(document)
        self._save_documents(documents)

    def get_documents(self):

        return self._read_documents()

    def delete_document(self, document_id):

        documents = self._read_documents()

        updated_documents = [
            doc for doc in documents
            if doc["document_id"] != document_id
        ]

        if len(updated_documents) == len(documents):
            return False

        self._save_documents(updated_documents)

        return True
