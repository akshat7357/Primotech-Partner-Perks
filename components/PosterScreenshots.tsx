"use client";

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Download, CheckCircle, XCircle } from 'lucide-react';
import { useState } from 'react';
import { Pagination } from '@/components/Pagination';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

// Types
type TabKey = 'pending' | 'approved' | 'declined';

type BaseItem = {
  id: number;
  lid: string;
  specialty: string;
  image: string;
  submissionDate: string;
  status: string;
  posterBy?: string;
  userId?: string;
};

type ApprovedDeclinedItem = BaseItem & {
  points: number;
  approvaldate: string;
};

// Sample data for different statuses (initial)
const initialPendingData: BaseItem[] = [
  {
    id: 1,
    lid: '40544',
    specialty: 'Cardiology',
    image: '📱',
    submissionDate: '07/12/2025',
    status: 'Pending Approval'
  },
  {
    id: 2,
    lid: '40545',
    specialty: 'Nephrology',
    image: '📱',
    submissionDate: '07/10/2025',
    status: 'Pending Approval'
  },
  {
    id: 3,
    lid: '40546',
    specialty: 'Allergy',
    image: '📱',
    submissionDate: '07/08/2025',
    status: 'Pending Approval'
  }
];

const initialApprovedData: ApprovedDeclinedItem[] = [
  {
    id: 4,
    lid: '40547',
    specialty: 'Dermatology',
    points: 100,
    image: '📱',
    submissionDate: '07/05/2025',
    approvaldate: '07/05/2025',
    status: 'Approved'
  },
  {
    id: 5,
    lid: '40548',
    specialty: 'Derma',
    points: 100,
    image: '📱',
    submissionDate: '07/05/2025',
    approvaldate: '07/05/2025',
    status: 'Approved'
  },
  {
    id: 6,
    lid: '40549',
    specialty: 'Orthopedics',
    points: 100,
    image: '📱',
    submissionDate: '07/01/2025',
    approvaldate: '07/01/2025',
    status: 'Approved'
  },
  {
    id: 7,
    lid: '40550',
    specialty: 'Pediatrics',
    points: 80,
    image: '📱',
    submissionDate: '06/28/2025',
    approvaldate: '10/28/2025',
    status: 'Approved'
  }
];

const initialDeclinedData: ApprovedDeclinedItem[] = [
  {
    id: 6,
    lid: '40549',
    specialty: 'Orthopedics',
    points: 100,
    image: '📱',
    submissionDate: '07/01/2025',
    approvaldate: '07/01/2025',
    status: 'Declined'
  },
  {
    id: 7,
    lid: '40550',
    specialty: 'Pediatrics',
    points: 80,
    image: '📱',
    submissionDate: '06/28/2025',
    approvaldate: '10/28/2025',
    status: 'Declined'
  }
];

export function PosterScreenshots() {
  const [currentPage, setCurrentPage] = useState(1);
  const [activeTab, setActiveTab] = useState<TabKey>('pending');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<BaseItem | null>(null);
  const [pending, setPending] = useState<BaseItem[]>(initialPendingData);
  const [approved, setApproved] = useState<ApprovedDeclinedItem[]>(initialApprovedData);
  const [declined, setDeclined] = useState<ApprovedDeclinedItem[]>(initialDeclinedData);
  const itemsPerPage = 10;
  
  // Get data based on active tab
  function getDataByTab(tab: 'pending'): BaseItem[];
  function getDataByTab(tab: 'approved'): ApprovedDeclinedItem[];
  function getDataByTab(tab: 'declined'): ApprovedDeclinedItem[];
  function getDataByTab(tab: TabKey): (BaseItem | ApprovedDeclinedItem)[];
  function getDataByTab(tab: TabKey) {
    switch (tab) {
      case 'pending':
        return pending;
      case 'approved':
        return approved;
      case 'declined':
        return declined;
      default:
        return [];
    }
  }
  
  const filteredData = getDataByTab(activeTab);
  const totalItems = filteredData.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentData = filteredData.slice(startIndex, endIndex);

  // Reset page when tab changes
  const handleTabChange = (value: string) => {
    setActiveTab(value as TabKey);
    setCurrentPage(1);
  };

  // Helper function to get status badge styling
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Pending Approval':
        return 'bg-yellow-100 text-yellow-800 pending-cls';
      case 'Approved':
        return 'px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm';
      case 'Declined':
        return 'px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm';
      default:
        return 'px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm';
    }
  };

  const openReview = (item: BaseItem) => {
    setSelectedItem(item);
    setIsDialogOpen(true);
  };

  const toApprovedDeclined = (
    item: BaseItem,
    status: 'Approved' | 'Declined'
  ): ApprovedDeclinedItem => ({
    ...item,
    status,
    points: 100,
    approvaldate: item.submissionDate || new Date().toLocaleDateString('en-US')
  });

  const approveSelected = () => {
    if (!selectedItem) return;
    setPending((prev) => prev.filter((i) => i.id !== selectedItem.id));
    setApproved((prev) => [toApprovedDeclined(selectedItem, 'Approved'), ...prev]);
    setIsDialogOpen(false);
    setActiveTab('approved');
  };

  const declineSelected = () => {
    if (!selectedItem) return;
    setPending((prev) => prev.filter((i) => i.id !== selectedItem.id));
    setDeclined((prev) => [toApprovedDeclined(selectedItem, 'Declined'), ...prev]);
    setIsDialogOpen(false);
    setActiveTab('declined');
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-gray-900">Poster Screenshots</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="pending">Pending ({pending.length})</TabsTrigger>
              <TabsTrigger value="approved">Approved ({approved.length})</TabsTrigger>
              <TabsTrigger value="declined">Declined ({declined.length})</TabsTrigger>
            </TabsList>
            
            {/* Pending Tab */}
            <TabsContent value="pending">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-4 px-4 font-semibold text-gray-700">LID</th>
                      <th className="text-left py-4 px-4 font-semibold text-gray-700">Specialty</th>
                      <th className="text-center py-4 px-4 font-semibold text-gray-700">Image</th>
                      <th className="text-center py-4 px-4 font-semibold text-gray-700">Submission Date</th>
                      <th className="text-center py-4 px-4 font-semibold text-gray-700">Status</th>
                      <th className="text-center py-4 px-4 font-semibold text-gray-700">Download</th>
                      <th className="text-center py-4 px-4 font-semibold text-gray-700">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getDataByTab('pending').slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((item) => (
                      <tr key={item.id} className="border-b table-hover">
                        <td className="py-4 px-4 font-medium">{item.lid}</td>
                        <td className="py-4 px-4 text-gray-600">{item.specialty}</td>
                        <td className="py-4 px-4 text-center">
                          <div className="flex justify-center">
                            <div className="w-10 h-10 bg-gray-100 rounded border flex items-center justify-center">
                              📱
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-center text-gray-600">{item.submissionDate}</td>
                        <td className="py-4 px-4 text-center">
                          <span className={getStatusBadge(item.status)}>
                            {item.status}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-center">
                          <Button variant="ghost" size="sm">
                            <Download className="w-4 h-4" />
                          </Button>
                        </td>
                        <td className="py-4 px-4 text-center">
                          <div className="flex justify-center space-x-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-green-600 hover:text-green-700 hover:bg-green-50"
                              onClick={() => openReview(item)}
                            >
                              <CheckCircle className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                              onClick={() => openReview(item)}
                            >
                              <XCircle className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {pending.length > 0 && (
                <Pagination
                  currentPage={currentPage}
                  totalPages={Math.ceil(pending.length / itemsPerPage)}
                  totalItems={pending.length}
                  itemsPerPage={itemsPerPage}
                  onPageChange={setCurrentPage}
                />
              )}
            </TabsContent>

            {/* Approved Tab */}
            <TabsContent value="approved">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-4 px-4 font-semibold text-gray-700">LID</th>
                      <th className="text-left py-4 px-4 font-semibold text-gray-700">Specialty</th>
                      <th className="text-center py-4 px-4 font-semibold text-gray-700">Points</th>
                      <th className="text-center py-4 px-4 font-semibold text-gray-700">Image</th>
                      <th className="text-center py-4 px-4 font-semibold text-gray-700">Submission Date</th>
                      <th className="text-center py-4 px-4 font-semibold text-gray-700">Approval Date</th>
                      <th className="text-center py-4 px-4 font-semibold text-gray-700">Status</th>
                      <th className="text-center py-4 px-4 font-semibold text-gray-700">Download</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getDataByTab('approved').slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((item) => (
                      <tr key={item.id} className="border-b table-hover">
                        <td className="py-4 px-4 font-medium">{item.lid}</td>
                        <td className="py-4 px-4 text-gray-600">{item.specialty}</td>
                        <td className="py-4 px-4 text-gray-600">{item.points}</td>
                        <td className="py-4 px-4 text-center">
                          <div className="flex justify-center">
                            <div className="w-10 h-10 bg-gray-100 rounded border flex items-center justify-center">
                              📱
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-center text-gray-600">{item.submissionDate}</td>
                        <td className="py-4 px-4 text-center text-gray-600">{item.approvaldate}</td>
                        <td className="py-4 px-4 text-center">
                          <span className={getStatusBadge(item.status)}>
                            {item.status}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-center">
                          <Button variant="ghost" size="sm">
                            <Download className="w-4 h-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {approved.length > 0 && (
                <Pagination
                  currentPage={currentPage}
                  totalPages={Math.ceil(approved.length / itemsPerPage)}
                  totalItems={approved.length}
                  itemsPerPage={itemsPerPage}
                  onPageChange={setCurrentPage}
                />
              )}
            </TabsContent>

            {/* Declined Tab */}
            <TabsContent value="declined">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-4 px-4 font-semibold text-gray-700">LID</th>
                      <th className="text-left py-4 px-4 font-semibold text-gray-700">Specialty</th>
                      <th className="text-center py-4 px-4 font-semibold text-gray-700">Points</th>
                      <th className="text-center py-4 px-4 font-semibold text-gray-700">Image</th>
                      <th className="text-center py-4 px-4 font-semibold text-gray-700">Submission Date</th>
                      <th className="text-center py-4 px-4 font-semibold text-gray-700">Approval Date</th>
                      <th className="text-center py-4 px-4 font-semibold text-gray-700">Status</th>
                      <th className="text-center py-4 px-4 font-semibold text-gray-700">Download</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getDataByTab('declined').slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((item) => (
                      <tr key={item.id} className="border-b table-hover">
                        <td className="py-4 px-4 font-medium">{item.lid}</td>
                        <td className="py-4 px-4 text-gray-600">{item.specialty}</td>
                        <td className="py-4 px-4 text-gray-600">{item.points}</td>
                        <td className="py-4 px-4 text-center">
                          <div className="flex justify-center">
                            <div className="w-10 h-10 bg-gray-100 rounded border flex items-center justify-center">
                              📱
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-center text-gray-600">{item.submissionDate}</td>
                        <td className="py-4 px-4 text-center text-gray-600">{item.approvaldate}</td>
                        <td className="py-4 px-4 text-center">
                          <span className={getStatusBadge(item.status)}>
                            {item.status}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-center">
                          <Button variant="ghost" size="sm">
                            <Download className="w-4 h-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {declined.length > 0 && (
                <Pagination
                  currentPage={currentPage}
                  totalPages={Math.ceil(declined.length / itemsPerPage)}
                  totalItems={declined.length}
                  itemsPerPage={itemsPerPage}
                  onPageChange={setCurrentPage}
                />
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Review Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl p-0">
          <div className="p-6">
            <DialogHeader className="mb-4">
              <div className="flex items-center justify-between">
                <DialogTitle className="text-2xl font-bold">Poster Review</DialogTitle>
                <Button variant="ghost" size="icon" className="rounded-full">
                  <Download className="w-5 h-5" />
                </Button>
              </div>
            </DialogHeader>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Left: Poster image */}
              <div className="flex items-center justify-center">
                <div className="w-[420px] h-[520px] bg-gray-100 border rounded-md overflow-hidden flex items-center justify-center">
                  {selectedItem?.image ? (
                    <span className="text-6xl">{selectedItem.image}</span>
                  ) : (
                    <div className="w-full h-full bg-gray-200" />
                  )}
                </div>
              </div>

              {/* Right: Meta details */}
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-y-6 text-sm">
                  <div className="text-gray-600">Poster by</div>
                  <div className="font-medium">{selectedItem?.posterBy ?? 'Tracy Blake'}</div>

                  <div className="text-gray-600">LID</div>
                  <div className="font-medium">{selectedItem?.lid}</div>

                  <div className="text-gray-600">User ID</div>
                  <div className="font-medium">{selectedItem?.userId ?? '5656'}</div>

                  <div className="text-gray-600">Submission Date</div>
                  <div className="font-medium">{selectedItem?.submissionDate}</div>
                </div>

                <div className="flex items-center justify-end gap-4 pt-6">
                  <Button
                    variant="outline"
                    className="border-red-300 text-red-600 hover:bg-red-50"
                    onClick={declineSelected}
                  >
                    <span className="mr-2">Decline Poster</span>
                    <XCircle className="w-4 h-4" />
                  </Button>
                  <Button
                    className="bg-gradient-to-r from-indigo-600 to-blue-500 text-white hover:from-indigo-700 hover:to-blue-600"
                    onClick={approveSelected}
                  >
                    <span className="mr-2">Approve Poster</span>
                    <CheckCircle className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}