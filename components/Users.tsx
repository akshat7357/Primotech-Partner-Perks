"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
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
import { Download, Edit, Trash2, Mail, Loader2 } from "lucide-react";
import { useMemo, useState, useEffect, useCallback } from "react";
import { Nunito } from "next/font/google";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ExportIcon from "@/assets/images/svg/Export-icon.svg";
import Image from "next/image";
import axios from "axios";
import { useToast } from "@/hooks/use-toast";
import { BACKEND_URL } from "@/lib/api";
import { buildApiUrl } from "@/lib/api";

const nunito = Nunito({ subsets: ["latin"] });

// API Response Types
type ApiUser = {
  user_id: number;
  lid: string;
  full_name: string;
  email: string;
  specialty: string;
  address: string | null;
  points: number | null;
  profile_image_url: string | null;
  created_at: string;
};

type ApiResponse = {
  data: {
    data: ApiUser[];
    page: number;
    per_page: number;
    total: number;
    total_pages: number;
  };
  message: string;
  status: boolean;
};

type UserRow = {
  lid: string;
  name: string;
  email: string;
  specialty: string;
  address: string;
  points: number;
  scannedPosters: number;
  joiningDate: string;
  profileImageUrl?: string;
  user_id: number;
};

// Helper function to convert API user to component user
const convertApiUserToUserRow = (apiUser: ApiUser): UserRow => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "2-digit",
      day: "2-digit",
      year: "numeric",
    });
  };

  return {
    lid: apiUser.lid,
    name: apiUser.full_name,
    email: apiUser.email,
    specialty: apiUser.specialty,
    address: apiUser.address || "N/A",
    points: apiUser.points || 0,
    scannedPosters: 0, // This would need to be fetched from another API
    joiningDate: formatDate(apiUser.created_at),
    profileImageUrl: apiUser.profile_image_url || undefined,
    user_id: apiUser.user_id,
  };
};

export function Users() {
  const { toast } = useToast();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [initialLoad, setInitialLoad] = useState(true);

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [form, setForm] = useState<UserRow | null>(null);

  // Fetch users from API
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);

    // Check cache first for initial load (no search, page 1)
    if (query === "" && page === 1 && perPage === 10) {
      const cached = sessionStorage.getItem("users-cache");
      if (cached) {
        try {
          const cacheData = JSON.parse(cached);
          // Use cache if it's less than 5 minutes old
          if (Date.now() - cacheData.timestamp < 5 * 60 * 1000) {
            setUsers(cacheData.data);
            setTotalPages(cacheData.totalPages);
            setTotal(cacheData.total);
            setInitialLoad(false);
            setLoading(false);
            return;
          }
        } catch (err) {
          // If cache is corrupted, continue with API call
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
  buildApiUrl(`user/fetch-users?${params}`),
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
        const convertedUsers = data.data.data.map(convertApiUserToUserRow);
        setUsers(convertedUsers);
        setTotalPages(data.data.total_pages);
        setTotal(data.data.total);
        setInitialLoad(false);
      } else {
        throw new Error(data.message || "Failed to fetch users");
      }
    } catch (err) {
      console.error("Error fetching users:", err);
      setError(err instanceof Error ? err.message : "Failed to fetch users");
    } finally {
      setLoading(false);
    }
  }, [page, perPage, query]);

  // Fetch users when component mounts or dependencies change
  useEffect(() => {
    // Immediate fetch for initial load
    fetchUsers();
  }, [fetchUsers]);

  // Preload data on component mount for faster subsequent loads
  useEffect(() => {
    const preloadData = async () => {
      try {
        const response = await fetch(
          buildApiUrl(`user/fetch-users?page=1&per_page=10`),
          {
            cache: "force-cache",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );
        // Don't set loading state for preload
        if (response.ok) {
          const data = await response.json();
          if (data.status && data.data.data.length > 0) {
            // Cache the data for faster subsequent loads
            sessionStorage.setItem(
              "users-cache",
              JSON.stringify({
                data: data.data.data.map(convertApiUserToUserRow),
                total: data.data.total,
                totalPages: data.data.total_pages,
                timestamp: Date.now(),
              })
            );
          }
        }
      } catch (err) {
        // Silent fail for preload
        console.log("Preload failed:", err);
      }
    };

    // Only preload if no cache exists
    const cached = sessionStorage.getItem("users-cache");
    if (!cached) {
      preloadData();
    }
  }, []);

  // Debounced search (only for user input, not initial load)
  useEffect(() => {
    // Skip debounce for initial load (when query is empty and page is 1)
    if (query === "" && page === 1) {
      return;
    }

    const timeoutId = setTimeout(() => {
      if (page !== 1) {
        setPage(1);
      } else {
        fetchUsers();
      }
    }, 300); // Reduced from 500ms to 300ms

    return () => clearTimeout(timeoutId);
  }, [query]);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const handlePerPageChange = (newPerPage: string) => {
    setPerPage(parseInt(newPerPage));
    setPage(1); // Reset to first page when changing per page
  };

  const editUserHandler = async () => {
    if (!form) return;
    setEditLoading(true);
    try {
      const res = await axios.put(
        `/api/user/update_user/${form.user_id}`,
        {
          full_name: form.name,
          email: form.email,
          specialty: form.specialty,
          address: form.address,
        }
      );

      console.log("response", res);
      if (res.status === 200) {
        toast({
          title: "Success",
          description: "User information has been saved successfully.",
        });
        setUsers((prev) =>
          prev.map((u) => (u.user_id === form.user_id ? form : u))
        );
        setIsEditOpen(false);
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description:
          error?.response?.data?.error ||
          "Failed to update user. Please try again.",
      });
    } finally {
      setEditLoading(false);
    }
  };

  const deleteUserHandler = async (userId: number) => {
    setDeleteLoading(true);
    try {
      const res = await axios.patch(
        `/api/user/delete-user/${userId}`
      );

      console.log("response", res);
      if (res.status === 200) {
        toast({
          title: "Success",
          description: "User has been deleted successfully.",
        });
        // Remove user from state
        setUsers((prev) => prev.filter((u) => u.user_id !== userId));
        setIsEditOpen(false);
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description:
          error?.response?.data?.error ||
          "Failed to delete user. Please try again.",
      });
    } finally {
      setDeleteLoading(false);
    }
  };

  const exportCSVHandler = async () => {
    setExportLoading(true);
    try {
      // Make API request with blob response type
      const res = await axios.get(`/api/user/export-users-csv`, {
        responseType: "blob",
      });

      // Create a Blob from the response data
      const blob = new Blob([res.data], { type: "text/csv" });

      // Create a temporary URL for the Blob
      const url = window.URL.createObjectURL(blob);

      // Create a temporary <a> element to trigger download
      const link = document.createElement("a");
      link.href = url;

      // Set the filename with timestamp
      const fileName = `users_export_${
        new Date().toISOString().split("T")[0]
      }.csv`;
      link.setAttribute("download", fileName);

      // Append to body, click, and cleanup
      document.body.appendChild(link);
      link.click();

      // Cleanup
      link.remove();
      window.URL.revokeObjectURL(url);

      // Show success toast
      toast({
        title: "Success!",
        description: "CSV file downloaded successfully.",
      });
    } catch (error) {
      console.error("Error downloading CSV:", error);

      // Show error toast
      toast({
        variant: "destructive",
        title: "Download Failed",
        description: "Failed to download CSV file. Please try again.",
      });
    } finally {
      setExportLoading(false);
    }
  };

  return (
    <div className={`${nunito.className} space-y-6`}>
      {/* Top bar: title, search, export */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-[32px] font-bold text-gray-900">Users</h1>
        <div className="flex w-full sm:w-auto items-center gap-3">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by Email, LID, User ID"
            className="bg-white border-gray-200 shadow-sm h-11 rounded-xl placeholder:text-gray-400"
          />
          <Button
            className={`h-11 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-[18px] ${
              exportLoading ? "cursor-wait" : ""
            }`}
            onClick={exportCSVHandler}
            disabled={exportLoading}
          >
            Export{" "}
            <Image
              src={ExportIcon}
              height={22}
              width={22}
              style={{ marginLeft: "10px" }}
              alt="Export"
              className=""
            />
          </Button>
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
          Showing {users.length} of {total} users
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Rows card */}
      <Card className="bg-white border-0 shadow-sm">
        <CardContent className="">
          {loading && initialLoad ? (
            <div className="space-y-3">
              {/* Skeleton loader for faster perceived loading */}
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center space-x-4 p-4">
                  <div className="w-12 h-4 bg-gray-200 rounded animate-pulse"></div>
                  <div className="flex-1 space-y-2">
                    <div className="w-32 h-4 bg-gray-200 rounded animate-pulse"></div>
                    <div className="w-48 h-3 bg-gray-200 rounded animate-pulse"></div>
                  </div>
                  <div className="w-20 h-4 bg-gray-200 rounded animate-pulse"></div>
                  <div className="w-24 h-4 bg-gray-200 rounded animate-pulse"></div>
                  <div className="w-16 h-4 bg-gray-200 rounded animate-pulse"></div>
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
                    <TableHead className="w-[60px] text-center px-0 font-semibold text-[#04103B] font-bold rounded-l-[8px]">
                      LID
                    </TableHead>
                    <TableHead className="min-w-[220px] font-semibold text-[#04103B] font-bold">
                      Name & Email
                    </TableHead>
                    <TableHead className="w-[160px] font-semibold text-[#04103B] font-bold">
                      Specialty
                    </TableHead>
                    <TableHead className="min-w-[230px] font-semibold text-[#04103B] font-bold">
                      Address
                    </TableHead>
                    <TableHead className="w-[80px] font-semibold text-[#04103B] font-bold">
                      Points
                    </TableHead>
                    <TableHead className="w-[230px] font-semibold text-[#04103B] font-bold">
                      Scanned Posters
                    </TableHead>
                    <TableHead className="w-[160px] font-semibold text-[#04103B] font-bold">
                      Joining Date
                    </TableHead>
                    <TableHead className="w-[100px] font-semibold text-[#04103B] font-bold rounded-r-[8px] pr-4">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((u, idx) => {
                    return (
                      <TableRow key={`user-row-${idx}-${u.lid}`}>
                        <TableCell className="bg-white border border-r-0 border-gray-200 rounded-l-[8px] text-gray-500 font-semibold">
                          {u.lid}
                        </TableCell>
                        <TableCell className="bg-white border-t border-b border-gray-200">
                          <div className="flex flex-col">
                            <span className="font-semibold text-gray-900">
                              {u.name}
                            </span>
                            <span className="text-blue-600 inline-flex items-center gap-1 break-all">
                              <Mail className="w-3.5 h-3.5" /> {u.email}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="bg-white border-t border-b border-gray-200 text-gray-700">
                          {u.specialty}
                        </TableCell>
                        <TableCell className="bg-white border-t border-b border-gray-200 text-gray-700">
                          {u.address}
                        </TableCell>
                        <TableCell className="bg-white text-center border-t border-b border-gray-200 text-gray-700">
                          {u.points}
                        </TableCell>
                        <TableCell className="bg-white text-center border-t border-b border-gray-200 text-gray-700">
                          {u.scannedPosters}
                        </TableCell>
                        <TableCell className="bg-white border-t border-b border-gray-200 text-gray-700 whitespace-nowrap">
                          {u.joiningDate}
                        </TableCell>
                        <TableCell className="bg-white border border-l-0 border-gray-200 rounded-r-[8px] text-right pr-4">
                          <div className="flex justify-end gap-3">
                            <button
                              className="text-indigo-600 hover:text-indigo-700 inline-flex items-center justify-center w-9 h-9 rounded-lg hover:bg-indigo-50"
                              onClick={() => {
                                setForm(u);
                                setIsEditOpen(true);
                              }}
                            >
                              <Edit className="w-4.5 h-4.5" />
                            </button>
                            <button
                              className={`text-indigo-600 hover:text-indigo-700 inline-flex items-center justify-center w-9 h-9 rounded-lg hover:bg-indigo-50 ${
                                deleteLoading ? "cursor-wait" : ""
                              }`}
                              onClick={() => deleteUserHandler(u.user_id)}
                              disabled={deleteLoading}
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

      {/* Edit User Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-[600px] p-0 rounded-2xl">
          <div className="p-6">
            <DialogHeader>
              <DialogTitle className="text-[22px] font-bold text-[#04103B]">
                Edit User
              </DialogTitle>
            </DialogHeader>

            {form && (
              <div className="mt-4 space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-[#04103B] mb-1">
                    LID
                  </label>
                  <Input
                    value={form.lid}
                    disabled
                    className="h-11 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#04103B] mb-1">
                    Name
                  </label>
                  <Input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="h-11 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#04103B] mb-1">
                    Email
                  </label>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    className="h-11 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#04103B] mb-1">
                    Specialty
                  </label>
                  <Select
                    value={form.specialty}
                    onValueChange={(v: string) =>
                      setForm({ ...form, specialty: v })
                    }
                  >
                    <SelectTrigger className="h-11 rounded-xl">
                      <SelectValue placeholder="Select specialty" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Rheumatology">Rheumatology</SelectItem>
                      <SelectItem value="Pediatrics">Pediatrics</SelectItem>
                      <SelectItem value="Orthopedics">Orthopedics</SelectItem>
                      <SelectItem value="Neurology">Neurology</SelectItem>
                      <SelectItem value="Oncology">Oncology</SelectItem>
                      <SelectItem value="Cardiology">Cardiology</SelectItem>
                      <SelectItem value="Dermatology">Dermatology</SelectItem>
                      <SelectItem value="Nephrology">Nephrology</SelectItem>
                      <SelectItem value="Allergy">Allergy</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#04103B] mb-1">
                    Address
                  </label>
                  <Input
                    value={form.address}
                    onChange={(e) =>
                      setForm({ ...form, address: e.target.value })
                    }
                    className="h-11 rounded-xl"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <Button
                    variant="outline"
                    className="h-11 rounded-xl text-gray-700"
                    onClick={() => setIsEditOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    className="h-11 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white"
                    onClick={editUserHandler}
                    disabled={editLoading}
                  >
                    {editLoading ? "Updating..." : "Update Information"}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
