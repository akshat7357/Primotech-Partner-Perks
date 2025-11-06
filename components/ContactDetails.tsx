"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Mail, Phone, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Nunito } from "next/font/google";
import { BACKEND_URL } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import axios from "axios";

const nunito = Nunito({ subsets: ["latin"] });

// API Response Types
type ApiContactSubmission = {
  contact_id: number;
  device_id: string;
  full_name: string;
  email: string;
  phone: string;
  message: string;
  user_id: number | null;
  created_at: string;
  updated_at: string;
  user_agent: string;
  forwarded_to: string;
  response_sent_at: string | null;
  metadata: any;
};

type ApiResponse = {
  data: {
    data: ApiContactSubmission[];
    page: number;
    per_page: number;
    total: number;
    total_pages: number;
  };
  message: string;
  status: boolean;
};

type ContactSubmissionRow = {
  contact_id: number;
  full_name: string;
  email: string;
  phone: string;
  message: string;
  user_id: number | null;
  created_at: string;
  forwarded_to: string;
};

// Helper function to convert API data to component data
const convertApiDataToRow = (
  apiData: ApiContactSubmission
): ContactSubmissionRow => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "2-digit",
      day: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return {
    contact_id: apiData.contact_id,
    full_name: apiData.full_name,
    email: apiData.email,
    phone: apiData.phone,
    message: apiData.message,
    user_id: apiData.user_id,
    created_at: formatDate(apiData.created_at),
    forwarded_to: apiData.forwarded_to,
  };
};

export function ContactDetails() {
  const { toast } = useToast();
  const [submissions, setSubmissions] = useState<ContactSubmissionRow[]>([]);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [initialLoad, setInitialLoad] = useState(true);

  // Fetch submissions from API
  const fetchSubmissions = useCallback(async () => {
    setLoading(true);
    setError(null);

    // Check cache first for initial load (no search, page 1)
    if (query === "" && page === 1 && perPage === 10) {
      const cached = sessionStorage.getItem("contact-submissions-cache");
      if (cached) {
        try {
          const cacheData = JSON.parse(cached);
          // Use cache if it's less than 5 minutes old
          if (Date.now() - cacheData.timestamp < 5 * 60 * 1000) {
            setSubmissions(cacheData.data);
            setTotalPages(cacheData.totalPages);
            setTotal(cacheData.total);
            setInitialLoad(false);
            setLoading(false);
            return;
          }
        } catch (err) {
          console.log("Cache corrupted, fetching from API");
        }
      }
    }

    try {
      const params = new URLSearchParams({
        page: page.toString(),
        per_page: perPage.toString(),
      });

      if (query.trim()) {
        params.append("search", query.trim());
      }

      const response = await fetch(
        `${BACKEND_URL}/api/contact-submissions?${params}`,
        {
          cache: "no-cache",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: ApiResponse = await response.json();

      if (data.status) {
        const convertedSubmissions = data.data.data.map(convertApiDataToRow);
        setSubmissions(convertedSubmissions);
        setTotalPages(data.data.total_pages);
        setTotal(data.data.total);
        setInitialLoad(false);

        // Cache the data for initial load only
        if (query === "" && page === 1 && perPage === 10) {
          sessionStorage.setItem(
            "contact-submissions-cache",
            JSON.stringify({
              data: convertedSubmissions,
              total: data.data.total,
              totalPages: data.data.total_pages,
              timestamp: Date.now(),
            })
          );
        }
      } else {
        throw new Error(data.message || "Failed to fetch contact submissions");
      }
    } catch (err) {
      console.error("Error fetching contact submissions:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Failed to fetch contact submissions"
      );
    } finally {
      setLoading(false);
    }
  }, [page, perPage, query]);

  // Fetch submissions when component mounts or dependencies change
  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  // Preload data on component mount
  useEffect(() => {
    const preloadData = async () => {
      try {
        const response = await fetch(
          `${BACKEND_URL}/api/contact-submissions?page=1&per_page=10`,
          {
            cache: "force-cache",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        if (response.ok) {
          const data = await response.json();
          if (data.status && data.data.data.length > 0) {
            sessionStorage.setItem(
              "contact-submissions-cache",
              JSON.stringify({
                data: data.data.data.map(convertApiDataToRow),
                total: data.data.total,
                totalPages: data.data.total_pages,
                timestamp: Date.now(),
              })
            );
          }
        }
      } catch (err) {
        console.log("Preload failed:", err);
      }
    };

    const cached = sessionStorage.getItem("contact-submissions-cache");
    if (!cached) {
      preloadData();
    }
  }, []);

  // Debounced search
  useEffect(() => {
    if (query === "" && page === 1) {
      return;
    }

    const timeoutId = setTimeout(() => {
      if (page !== 1) {
        setPage(1);
      } else {
        fetchSubmissions();
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [query]);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const handlePerPageChange = (newPerPage: string) => {
    setPerPage(parseInt(newPerPage));
    setPage(1);
  };

  const deleteHandler = async (contactId: number) => {
    setDeleteLoading(true);
    try {
      const res = await axios.delete(
        `${BACKEND_URL}/api/contact-submissions/${contactId}`
      );

      if (res.status === 200) {
        toast({
          title: "Success",
          description: "Contact submission has been deleted successfully.",
        });
        // Remove submission from state
        setSubmissions((prev) =>
          prev.filter((s) => s.contact_id !== contactId)
        );
        setTotal((prev) => prev - 1);

        // Clear cache
        sessionStorage.removeItem("contact-submissions-cache");
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description:
          error?.response?.data?.message ||
          "Failed to delete contact submission. Please try again.",
      });
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className={`${nunito.className} space-y-6`}>
      {/* Top bar: title and search */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-[32px] font-bold text-gray-900">
          Contact Submissions
        </h1>
        <div className="flex w-full sm:w-auto items-center gap-3">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by Name, Email, Phone, ID"
            className="bg-white border-gray-200 shadow-sm h-11 rounded-xl placeholder:text-gray-400"
          />
        </div>
      </div>

      {/* Show per page selector */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">Show</span>
          <Select
            value={perPage.toString()}
            onValueChange={handlePerPageChange}
          >
            <SelectTrigger className="w-20 h-8">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="5">5</SelectItem>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="25">25</SelectItem>
              <SelectItem value="50">50</SelectItem>
            </SelectContent>
          </Select>
          <span className="text-sm text-gray-600">per page</span>
        </div>
        <div className="text-sm text-gray-600">
          Showing {submissions.length} of {total} submissions
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Table Card */}
      <Card className="bg-white border-0 shadow-sm">
        <CardContent className="">
          {loading && initialLoad ? (
            <div className="space-y-3">
              {/* Skeleton loader */}
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center space-x-4 p-4">
                  <div className="w-12 h-4 bg-gray-200 rounded animate-pulse"></div>
                  <div className="flex-1 space-y-2">
                    <div className="w-32 h-4 bg-gray-200 rounded animate-pulse"></div>
                    <div className="w-48 h-3 bg-gray-200 rounded animate-pulse"></div>
                  </div>
                  <div className="w-40 h-4 bg-gray-200 rounded animate-pulse"></div>
                  <div className="w-20 h-4 bg-gray-200 rounded animate-pulse"></div>
                </div>
              ))}
            </div>
          ) : loading ? (
            <div className="flex items-center justify-center py-4">
              <div className="flex items-center space-x-2">
                <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                <p className="text-gray-600 text-sm">Updating...</p>
              </div>
            </div>
          ) : (
            <>
              <Table className="text-gray-700 border-separate border-spacing-y-3">
                <TableHeader>
                  <TableRow className="[&_th]:bg-gray-50 [&_th]:border [&_th]:border-gray-100">
                    <TableHead className="w-[80px] text-center px-0 font-semibold text-[#04103B] font-bold rounded-l-[8px]">
                      ID
                    </TableHead>
                    <TableHead className="min-w-[220px] font-semibold text-[#04103B] font-bold">
                      Name & Email
                    </TableHead>
                    <TableHead className="w-[140px] font-semibold text-[#04103B] font-bold">
                      Phone
                    </TableHead>
                    <TableHead className="min-w-[300px] font-semibold text-[#04103B] font-bold">
                      Message
                    </TableHead>
                    <TableHead className="w-[160px] font-semibold text-[#04103B] font-bold">
                      Submitted At
                    </TableHead>
                    <TableHead className="w-[160px] font-semibold text-[#04103B] font-bold">
                      Forwarded To
                    </TableHead>
                    <TableHead className="w-[100px] font-semibold text-[#04103B] font-bold rounded-r-[8px] pr-4">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {submissions.map((submission, idx) => {
                    return (
                      <TableRow
                        key={`submission-row-${idx}-${submission.contact_id}`}
                      >
                        <TableCell className="bg-white border border-r-0 border-gray-200 rounded-l-[8px] text-gray-500 font-semibold text-center">
                          {submission.contact_id}
                        </TableCell>
                        <TableCell className="bg-white border-t border-b border-gray-200">
                          <div className="flex flex-col">
                            <span className="font-semibold text-gray-900">
                              {submission.full_name}
                            </span>
                            <span className="text-blue-600 inline-flex items-center gap-1 break-all text-sm">
                              <Mail className="w-3.5 h-3.5" />
                              {submission.email}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="bg-white border-t border-b border-gray-200 text-gray-700">
                          <span className="inline-flex items-center gap-1">
                            <Phone className="w-3.5 h-3.5" />
                            {submission.phone}
                          </span>
                        </TableCell>
                        <TableCell className="bg-white border-t border-b border-gray-200 text-gray-700">
                          <div
                            className="max-w-[300px] truncate"
                            title={submission.message}
                          >
                            {submission.message}
                          </div>
                        </TableCell>
                        <TableCell className="bg-white border-t border-b border-gray-200 text-gray-700 whitespace-nowrap text-sm">
                          {submission.created_at}
                        </TableCell>
                        <TableCell className="bg-white border-t border-b border-gray-200 text-gray-700">
                          {submission.forwarded_to}
                        </TableCell>
                        <TableCell className="bg-white border border-l-0 border-gray-200 rounded-r-[8px] text-right pr-4">
                          <div className="flex justify-end gap-3">
                            <button
                              className={`text-red-600 hover:text-red-700 inline-flex items-center justify-center w-9 h-9 rounded-lg hover:bg-red-50 ${
                                deleteLoading ? "cursor-wait opacity-50" : ""
                              }`}
                              onClick={() =>
                                deleteHandler(submission.contact_id)
                              }
                              disabled={deleteLoading}
                              title="Delete submission"
                            >
                              <Trash2 className="w-4.5 h-4.5" />
                            </button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-end px-6 py-4">
                  <Pagination>
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious
                          href="#"
                          onClick={(e) => {
                            e.preventDefault();
                            if (page > 1) handlePageChange(page - 1);
                          }}
                          className={
                            page <= 1 ? "pointer-events-none opacity-50" : ""
                          }
                        />
                      </PaginationItem>
                      {Array.from({ length: Math.min(5, totalPages) }).map(
                        (_, i) => {
                          let pageNum: number;
                          if (totalPages <= 5) {
                            pageNum = i + 1;
                          } else if (page <= 3) {
                            pageNum = i + 1;
                          } else if (page >= totalPages - 2) {
                            pageNum = totalPages - 4 + i;
                          } else {
                            pageNum = page - 2 + i;
                          }

                          return (
                            <PaginationItem key={pageNum}>
                              <PaginationLink
                                href="#"
                                isActive={page === pageNum}
                                onClick={(e) => {
                                  e.preventDefault();
                                  handlePageChange(pageNum);
                                }}
                              >
                                {pageNum}
                              </PaginationLink>
                            </PaginationItem>
                          );
                        }
                      )}
                      {totalPages > 5 && <PaginationEllipsis />}
                      <PaginationItem>
                        <PaginationNext
                          href="#"
                          onClick={(e) => {
                            e.preventDefault();
                            if (page < totalPages) handlePageChange(page + 1);
                          }}
                          className={
                            page >= totalPages
                              ? "pointer-events-none opacity-50"
                              : ""
                          }
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
