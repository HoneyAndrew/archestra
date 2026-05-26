import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { ConnectorFilesSection } from "./connector-files-section";

const failedFile = {
  id: "file-1",
  connectorId: "connector-1",
  originalName: "failed.txt",
  mimeType: "text/plain",
  fileSize: 128,
  contentHash: "hash-1",
  createdAt: "2026-05-26T00:00:00.000Z",
  processingStatus: "completed",
  processingError: null,
  embeddingStatus: "failed",
  embeddingError: "dimensions_mismatch",
};

vi.mock("@/lib/knowledge/connector-files.query", () => ({
  formatFileSize: (bytes: number) => `${bytes} B`,
  useConnectorFilesPaginated: () => ({
    data: {
      data: [failedFile],
      pagination: {
        currentPage: 1,
        limit: 10,
        total: 1,
        totalPages: 1,
        hasNext: false,
        hasPrev: false,
      },
    },
    isFetching: false,
    isPending: false,
  }),
  useConnectorFile: () => ({ data: failedFile }),
  useDeleteConnectorFile: () => ({ mutateAsync: vi.fn() }),
  useUploadConnectorFiles: () => ({ mutateAsync: vi.fn() }),
}));

vi.mock("@/components/ui/badge", () => ({
  Badge: ({
    children,
    className,
  }: {
    children: ReactNode;
    className?: string;
  }) => <span className={className}>{children}</span>,
}));

vi.mock("@/components/ui/button", () => ({
  Button: ({
    children,
    ...props
  }: {
    children: ReactNode;
    [key: string]: unknown;
  }) => <button {...props}>{children}</button>,
}));

vi.mock("@/components/ui/data-table", () => ({
  DataTable: ({
    columns,
    data,
  }: {
    columns: Array<{
      id?: string;
      cell?: (ctx: { row: { original: typeof failedFile } }) => ReactNode;
    }>;
    data: (typeof failedFile)[];
  }) => {
    const statusColumn = columns.find((column) => column.id === "status");
    return (
      <div>
        {data.map((row) => (
          <div key={row.id}>
            {statusColumn?.cell?.({ row: { original: row } })}
          </div>
        ))}
      </div>
    );
  },
}));

vi.mock("@/components/ui/input", () => ({
  Input: (props: Record<string, unknown>) => <input {...props} />,
}));

vi.mock("@/components/ui/tooltip", () => ({
  Tooltip: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  TooltipTrigger: ({ children }: { children: ReactNode }) => (
    <div>{children}</div>
  ),
  TooltipContent: ({ children }: { children: ReactNode }) => (
    <div>{children}</div>
  ),
}));

describe("ConnectorFilesSection", () => {
  it("shows embedding failure details in the failed status tooltip", () => {
    render(<ConnectorFilesSection connectorId="connector-1" />);

    expect(screen.getByText("Failed")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Embedding dimensions mismatch. Check the configured embedding model dimensions.",
      ),
    ).toBeInTheDocument();
  });
});
