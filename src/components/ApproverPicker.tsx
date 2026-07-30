"use client";

import { useState } from "react";
import { Button, Form, ListGroup, Modal } from "react-bootstrap";

interface Candidate {
  id: string;
  name: string;
  email?: string;
}

function matchesSearch(candidate: Candidate, search: string) {
  const q = search.trim().toLowerCase();
  if (!q) return true;
  return (
    candidate.name.toLowerCase().startsWith(q) ||
    (candidate.email?.toLowerCase().startsWith(q) ?? false)
  );
}

function CandidateSearchList({
  candidates,
  search,
  onSearchChange,
  onToggle,
}: {
  candidates: Candidate[];
  search: string;
  onSearchChange: (value: string) => void;
  onToggle: (id: string) => void;
}) {
  const filtered = candidates.filter((c) => matchesSearch(c, search));

  return (
    <div>
      <Form.Control
        placeholder="名前・メールアドレスで検索"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        className="mb-2"
      />
      <div
        className="border rounded"
        style={{ maxHeight: 320, overflowY: "auto" }}
      >
        {filtered.length === 0 ? (
          <p className="text-muted small text-center mb-0 p-3">
            該当する候補がいません
          </p>
        ) : (
          <ListGroup variant="flush">
            {filtered.map((c) => (
              <ListGroup.Item key={c.id} action onClick={() => onToggle(c.id)}>
                <div>{c.name}</div>
                {c.email && <div className="small text-muted">{c.email}</div>}
              </ListGroup.Item>
            ))}
          </ListGroup>
        )}
      </div>
    </div>
  );
}

function SelectedList({
  selected,
  onToggle,
}: {
  selected: Candidate[];
  onToggle: (id: string) => void;
}) {
  if (selected.length === 0) {
    return (
      <p className="text-muted small text-center mb-0 p-3 border rounded">
        まだ選択されていません
      </p>
    );
  }

  return (
    <div
      className="border rounded"
      style={{ maxHeight: 320, overflowY: "auto" }}
    >
      <ListGroup variant="flush">
        {selected.map((c) => (
          <ListGroup.Item
            key={c.id}
            className="d-flex justify-content-between align-items-center"
          >
            <div>
              <div>{c.name}</div>
              {c.email && <div className="small text-muted">{c.email}</div>}
            </div>
            <Button
              size="sm"
              variant="outline-danger"
              onClick={() => onToggle(c.id)}
              aria-label={`${c.name}を削除`}
            >
              ×
            </Button>
          </ListGroup.Item>
        ))}
      </ListGroup>
    </div>
  );
}

export function ApproverPicker({
  candidates,
  selectedIds,
  onToggle,
  error,
}: {
  candidates: Candidate[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  error?: string;
}) {
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);

  const selected = selectedIds
    .map((id) => candidates.find((c) => c.id === id))
    .filter((c): c is Candidate => !!c);
  const available = candidates.filter((c) => !selectedIds.includes(c.id));

  return (
    <div>
      <p className="text-muted small">
        承認者を選択してください（1名以上必須）
      </p>

      {/* デスクトップ: 候補・選択済みの二列振り分けUI */}
      <div className="d-none d-md-flex gap-3">
        <div className="flex-fill">
          <div className="fw-bold small mb-2">候補</div>
          <CandidateSearchList
            candidates={available}
            search={search}
            onSearchChange={setSearch}
            onToggle={onToggle}
          />
        </div>
        <div className="flex-fill">
          <div className="fw-bold small mb-2">選択済み（{selected.length}名）</div>
          <SelectedList selected={selected} onToggle={onToggle} />
        </div>
      </div>

      {/* モバイル: 選択済み一覧＋モーダルで候補を追加 */}
      <div className="d-md-none">
        <div className="fw-bold small mb-2">選択済み（{selected.length}名）</div>
        <SelectedList selected={selected} onToggle={onToggle} />
        <Button
          variant="outline-primary"
          className="w-100 mt-2"
          onClick={() => setShowModal(true)}
        >
          承認者を追加
        </Button>
      </div>

      {error && <div className="text-danger small mt-2">{error}</div>}

      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>承認者を追加</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <CandidateSearchList
            candidates={available}
            search={search}
            onSearchChange={setSearch}
            onToggle={onToggle}
          />
        </Modal.Body>
        <Modal.Footer className="modal-footer-responsive">
          <Button variant="outline-secondary" onClick={() => setShowModal(false)}>
            閉じる
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
