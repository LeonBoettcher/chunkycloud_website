"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import JobCards from "./JobCards";
import LoadingCards from "./LoadingCards";
import type { JobStatus } from "../../lib/api-client";
import { useSession } from "../auth/components/SessionProvider";

// TODO: Add a clear prompt/CTA for users who are not logged in.
const statusOptions: JobStatus[] = [
  "draft",
  "queued",
  "running",
  "completed",
  "aborted",
];

type SortOption = "createdAt" | "startedAt" | "finishedAt";
type OrderOption = "asc" | "desc";

export default function JobsPage() {
  const session = useSession();
  const { isLoggedIn } = session;
  const userId =
    "userId" in session && typeof session.userId === "number"
      ? session.userId
      : undefined;
  const [selectedStatus, setSelectedStatus] =
    useState<JobStatus[]>(statusOptions);
  const [selectedSort, setSelectedSort] = useState<SortOption>("createdAt");
  const [selectedOrder, setSelectedOrder] = useState<OrderOption>("desc");
  const [isPublic, setIsPublic] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageLimit, setPageLimit] = useState(25);
  const [totalPages, setTotalPages] = useState(1);
  const [jobsAreEmpty, setJobsAreEmpty] = useState(false);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedStatus, selectedSort, selectedOrder, isPublic, pageLimit]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const toggleStatus = (status: JobStatus) => {
    setSelectedStatus((current) =>
      current.includes(status)
        ? current.filter((value) => value !== status)
        : [...current, status],
    );
  };

  const resetFilters = () => {
    setSelectedStatus(statusOptions);
    setSelectedSort("createdAt");
    setSelectedOrder("desc");
    setIsPublic(true);
    setPageLimit(25);
  };

  const createdByUserId = isLoggedIn && !isPublic ? userId : undefined;

  const visiblePages = [...new Set([
    1,
    currentPage - 1,
    currentPage,
    currentPage + 1,
    totalPages,
  ])].filter((page) => page >= 1 && page <= totalPages).sort((a, b) => a - b);
  const paginationItems: Array<number | string> = [];
  visiblePages.forEach((page, index) => {
    const previousPage = visiblePages[index - 1];
    if (previousPage != null && page - previousPage === 2) {
      paginationItems.push(previousPage + 1);
    } else if (previousPage != null && page - previousPage > 2) {
      paginationItems.push(`gap-${previousPage}`);
    }
    paginationItems.push(page);
  });

  return (
    <div className="relative isolate flex-1 bg-slate-950">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[min(100%,64rem)] bg-cover bg-center"
        style={{
          backgroundImage: "url(/images/boscawinks-Give_that_back.webp)",
        }}
      >
        <div
          className="absolute inset-0 backdrop-blur-sm"
          style={{
            backgroundImage: [
              "linear-gradient(to bottom, rgba(2,6,23,0.05), var(--color-slate-950))",
              "linear-gradient(135deg, rgba(15,23,42,0.92), rgba(23,37,84,0.65) 50%, rgba(30,58,138,0.45))",
            ].join(", "),
          }}
        />
      </div>
      <div className="absolute bottom-2 left-2 z-10 text-white/90">
        <Link href="https://www.planetminecraft.com/member/boscawinks/">
          &ldquo;Give that back&rdquo; by boscawinks
        </Link>
      </div>
      <div className="relative z-10 mx-auto w-full max-w-full px-4 sm:px-6 lg:px-8">
        <header className="pt-6">
          <h1 className="mb-6 text-2xl font-bold tracking-tight text-base-content sm:text-3xl">
            Jobs
          </h1>

          <div className="flex flex-col gap-4 rounded-box bg-base-200/95 p-4 text-base-content shadow-sm backdrop-blur-md xl:flex-row xl:items-end xl:justify-between">
            <fieldset className="min-w-0">
              <legend className="mb-2 text-sm font-medium text-base-content/80">
                Status
              </legend>
              <div className="flex flex-wrap gap-1.5">
                {statusOptions.map((status) => {
                  const isActive = selectedStatus.includes(status);
                  return (
                    <button
                      key={status}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => toggleStatus(status)}
                      className={`btn btn-sm rounded-full border-0 capitalize ${
                        isActive
                          ? "btn-primary"
                          : "btn-ghost text-base-content/80"
                      }`}
                    >
                      {status === "aborted" ? "Cancelled" : status}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="flex flex-wrap items-end gap-3">
              <label className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-none">
                <span className="text-sm font-medium text-base-content/80">Sort by</span>
                <select
                  className="select select-sm w-full bg-base-100 sm:w-32"
                  value={selectedSort}
                  onChange={(event) => setSelectedSort(event.target.value as SortOption)}
                >
                  <option value="createdAt">Created</option>
                  <option value="startedAt">Started</option>
                  <option value="finishedAt">Finished</option>
                </select>
              </label>
              <label className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-none">
                <span className="text-sm font-medium text-base-content/80">Order</span>
                <select
                  className="select select-sm w-full bg-base-100 sm:w-36"
                  value={selectedOrder}
                  onChange={(event) => setSelectedOrder(event.target.value as OrderOption)}
                >
                  <option value="desc">Newest first</option>
                  <option value="asc">Oldest first</option>
                </select>
              </label>
              {isLoggedIn && (
                <fieldset>
                  <legend className="mb-2 text-sm font-medium text-base-content/80">Show</legend>
                  <div className="join">
                    <button
                      type="button"
                      className={`btn btn-sm join-item ${isPublic ? "btn-primary" : "btn-ghost"}`}
                      aria-pressed={isPublic}
                      onClick={() => setIsPublic(true)}
                    >
                      Public jobs
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm join-item ${!isPublic ? "btn-primary" : "btn-ghost"}`}
                      aria-pressed={!isPublic}
                      onClick={() => setIsPublic(false)}
                    >
                      My jobs
                    </button>
                  </div>
                </fieldset>
              )}
              <button
                type="button"
                className="btn btn-ghost btn-sm text-base-content/80"
                onClick={resetFilters}
              >
                Reset
              </button>
            </div>
          </div>
        </header>

        <section className="pt-6 pb-12">
          {jobsAreEmpty && (
            <div className="flex w-full justify-center px-4 pb-8">
              <div className="mx-auto max-w-xl rounded-2xl border border-base-300/80 bg-base-100/90 p-8 text-center shadow-xl backdrop-blur-sm">
                <h2 className="text-xl font-semibold text-base-content">No matching jobs</h2>
                <p className="mt-3 text-base-content/80">
                  Try changing your filters or create a new render job.
                </p>
                <div className="mt-6 flex justify-center gap-3">
                  <Link
                    href="/new"
                    prefetch={false}
                    className="btn btn-primary btn-sm"
                  >
                    Create a Job
                  </Link>
                  <Link href="/" className="btn btn-ghost btn-sm">
                    Back Home
                  </Link>
                </div>
              </div>
            </div>
          )}

          <div className={`${jobsAreEmpty ? "hidden" : "grid"} grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4`}>
            <Suspense fallback={<LoadingCards />}>
              <JobCards
                status={selectedStatus}
                sort={selectedSort}
                order={selectedOrder}
                createdBy={createdByUserId}
                page={currentPage}
                limit={pageLimit}
                onPaginationInfo={setTotalPages}
                onEmptyState={setJobsAreEmpty}
              />
            </Suspense>
          </div>
          {totalPages > 1 && !jobsAreEmpty && (
            <nav aria-label="Jobs pagination" className="mt-6 flex justify-center">
              <div className="join shadow-sm">
                <button
                  type="button"
                  className="btn btn-sm join-item min-w-8 px-2"
                  aria-label="Previous page"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                >
                  &lt;
                </button>
                {paginationItems.map((item) =>
                  typeof item === "number" ? (
                    <button
                      key={item}
                      type="button"
                      className={`btn btn-sm join-item min-w-8 px-2 ${item === currentPage ? "btn-primary" : ""}`}
                      aria-label={`Page ${item}`}
                      aria-current={item === currentPage ? "page" : undefined}
                      onClick={() => setCurrentPage(item)}
                    >
                      {item}
                    </button>
                  ) : (
                    <span key={item} className="btn btn-sm join-item min-w-8 px-2 cursor-default" aria-hidden="true">
                      …
                    </span>
                  ),
                )}
                <button
                  type="button"
                  className="btn btn-sm join-item min-w-8 px-2"
                  aria-label="Next page"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                >
                  &gt;
                </button>
              </div>
            </nav>
          )}
        </section>
      </div>
    </div>
  );
}
