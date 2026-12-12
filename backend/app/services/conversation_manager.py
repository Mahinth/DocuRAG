
import json
from pathlib import Path
from uuid import uuid4
from datetime import datetime, timezone


class ConversationManager:

    def __init__(self):
        self.data_dir = Path("data")
        self.data_dir.mkdir(parents=True, exist_ok=True)

        self.file_path = self.data_dir / "conversations.json"

        if not self.file_path.exists():
            self.file_path.write_text("[]", encoding="utf-8")

    def _read(self):
        return json.loads(
            self.file_path.read_text(encoding="utf-8")
        )

    def _save(self, conversations):
        self.file_path.write_text(
            json.dumps(conversations, indent=4),
            encoding="utf-8"
        )

    def create_conversation(self, title="New Conversation"):
        conversations = self._read()

        conversation = {
            "conversation_id": str(uuid4()),
            "title": title,
            "messages": [],
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        }

        conversations.append(conversation)
        self._save(conversations)

        return conversation

    def get_conversations(self):
        return self._read()

    def get_conversation(self, conversation_id):
        conversations = self._read()

        for conversation in conversations:
            if conversation["conversation_id"] == conversation_id:
                return conversation

        return None

    def add_message(self, conversation_id, role, content, sources=None):
        conversations = self._read()

        for conversation in conversations:
            if conversation["conversation_id"] == conversation_id:

                conversation["messages"].append({
                    "role": role,
                    "content": content,
                    "sources": sources or [],
                    "created_at": datetime.now(timezone.utc).isoformat()
                })

                if role == "user" and len(conversation["messages"]) == 1:
                    conversation["title"] = content[:50]

                conversation["updated_at"] = datetime.now(timezone.utc).isoformat()

                self._save(conversations)
                return conversation

        return None

    def delete_conversation(self, conversation_id):
        conversations = self._read()

        updated = [
            conversation
            for conversation in conversations
            if conversation["conversation_id"] != conversation_id
        ]

        if len(updated) == len(conversations):
            return False

        self._save(updated)
        return True
