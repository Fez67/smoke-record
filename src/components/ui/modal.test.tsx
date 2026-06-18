// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Modal } from "./Modal";

afterEach(cleanup);

function ModalHarness({ onClose }: { onClose: () => void }) {
  const [open, setOpen] = useState(true);
  return (
    <>
      <button type="button">打开弹窗</button>
      <Modal
        open={open}
        title="测试弹窗"
        onClose={() => {
          onClose();
          setOpen(false);
        }}
      >
        <button type="button">第一个操作</button>
        <button type="button">最后一个操作</button>
      </Modal>
    </>
  );
}

describe("Modal", () => {
  it("exposes dialog semantics and closes with Escape", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<ModalHarness onClose={onClose} />);

    expect(screen.getByRole("dialog")).toHaveAttribute("aria-modal", "true");
    expect(screen.getByRole("dialog")).toHaveAccessibleName("测试弹窗");
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("locks page scrolling while open and restores it after close", async () => {
    const user = userEvent.setup();
    render(<ModalHarness onClose={() => undefined} />);

    expect(document.body.style.overflow).toBe("hidden");
    await user.keyboard("{Escape}");
    expect(document.body.style.overflow).toBe("");
  });

  it("keeps Tab focus inside the dialog", async () => {
    const user = userEvent.setup();
    render(<ModalHarness onClose={() => undefined} />);

    const closeButton = screen.getByRole("button", { name: "关闭" });
    const lastButton = screen.getByRole("button", { name: "最后一个操作" });
    lastButton.focus();
    await user.tab();
    expect(closeButton).toHaveFocus();
  });
});
