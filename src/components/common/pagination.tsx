import { useTransition } from "react";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export interface PaginationLabels {
  rowsPerPage?: string;
  totalData?: (count: number) => string;
  pageInfo?: (current: number, total: number) => string;
}

export interface PaginationProps {
  pageIndex: number;
  pageSize: number;
  pageCount: number;
  totalData: number;
  pageSizeOptions?: number[];
  labels?: PaginationLabels;
  className?: string;
  onPageChange: (pageIndex: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}

export function Pagination({
  pageIndex,
  pageSize,
  pageCount,
  totalData,
  pageSizeOptions = [10, 25, 50, 100],
  labels,
  className,
  onPageChange,
  onPageSizeChange,
}: PaginationProps) {
  const [, startTransition] = useTransition();
  const totalPages = Math.max(pageCount, 1);
  const rowsPerPageLabel = labels?.rowsPerPage ?? "Tampilkan per halaman";

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-between gap-4 text-xs text-muted-foreground sm:flex-row",
        className,
      )}
    >
      <div className="flex items-center gap-2">
        <span>{rowsPerPageLabel}</span>
        <Select
          value={String(pageSize)}
          onValueChange={(value) => startTransition(() => onPageSizeChange(Number(value)))}
        >
          <SelectTrigger className="h-8 w-[4.5rem] border-border/60 bg-background text-xs" aria-label={rowsPerPageLabel}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {pageSizeOptions.map((size) => (
              <SelectItem key={size} value={String(size)}>
                {size}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span>{labels?.totalData ? labels.totalData(totalData) : `| Total ${totalData} data`}</span>
      </div>

      <div className="flex items-center gap-1.5">
        <span className="mr-2 font-medium">
          {labels?.pageInfo
            ? labels.pageInfo(pageIndex + 1, totalPages)
            : `Halaman ${pageIndex + 1} dari ${totalPages}`}
        </span>
        <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => startTransition(() => onPageChange(0))} disabled={pageIndex <= 0} aria-label="Halaman pertama">
          <ChevronsLeft className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => startTransition(() => onPageChange(Math.max(0, pageIndex - 1)))} disabled={pageIndex <= 0} aria-label="Halaman sebelumnya">
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => startTransition(() => onPageChange(Math.min(totalPages - 1, pageIndex + 1)))} disabled={pageIndex >= totalPages - 1} aria-label="Halaman berikutnya">
          <ChevronRight className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => startTransition(() => onPageChange(totalPages - 1))} disabled={pageIndex >= totalPages - 1} aria-label="Halaman terakhir">
          <ChevronsRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
