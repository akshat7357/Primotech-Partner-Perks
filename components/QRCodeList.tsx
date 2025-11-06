"use client";

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trash2, Plus, Upload, Calendar, ChevronDown } from 'lucide-react';
import { ChangeEvent, DragEvent, useState } from 'react';
import { Pagination } from '@/components/Pagination';
import QRSampleImage from '@/assets/images/QR-sample.png';
import Image from 'next/image';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

const initialQrCodeData = [
  {
    id: 1,
    name: 'physiciansweekly-pwp-25JNN-W4-OWL07/?lid=35296&poster_code=NN-W4-OWL07',
    specialty: 'Rheumatology',
    points: 10,
    expiryDate: '09/25/2025',
    image: QRSampleImage
  },
  {
    id: 2,
    name: 'physiciansweekly-pwp-25JNN-W4-OWL07/?lid=35296&poster_code=NN-W4-OWL07',
    specialty: 'Rheumatology',
    points: 10,
    expiryDate: '09/25/2025',
    image: QRSampleImage
  },
  {
    id: 3,
    name: 'physiciansweekly-pwp-25JNN-W4-OWL07/?lid=35296&poster_code=NN-W4-OWL07',
    specialty: 'Pediatrics',
    points: 10,
    expiryDate: '09/24/2025',
    image: QRSampleImage
  },
  {
    id: 4,
    name: 'physiciansweekly-pwp-25JNN-W4-OWL07/?lid=35296&poster_code=NN-W4-OWL07',
    specialty: 'Orthopedics',
    points: 10,
    expiryDate: '09/24/2025',
    image: QRSampleImage
  },
  {
    id: 5,
    name: 'physiciansweekly-pwp-25JNN-W4-OWL07/?lid=35296&poster_code=NN-W4-OWL07',
    specialty: 'Neurology',
    points: 10,
    expiryDate: '09/22/2025',
    image: QRSampleImage
  },
  {
    id: 6,
    name: 'physiciansweekly-pwp-25JNN-W4-OWL07/?lid=35296&poster_code=NN-W4-OWL07',
    specialty: 'Oncology',
    points: 10,
    expiryDate: '09/20/2025',
    image: QRSampleImage
  }
];

export function QRCodeList() {
  const [currentPage, setCurrentPage] = useState(1);
  const [rows, setRows] = useState(initialQrCodeData);
  const [isOpen, setIsOpen] = useState(false);

  const [name, setName] = useState('');
  const [confirmName, setConfirmName] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [points, setPoints] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const itemsPerPage = 10;
  const totalItems = rows.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentData = rows.slice(startIndex, endIndex);

  const specialties = [
    'Rheumatology',
    'Pediatrics',
    'Orthopedics',
    'Neurology',
    'Oncology',
    'Dermatology'
  ];

  const resetForm = () => {
    setName('');
    setConfirmName('');
    setSpecialty('');
    setPoints('');
    setExpiryDate('');
    setImagePreview(null);
  };

  const onDropFile = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const onPickFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const onSubmit = () => {
    if (!name || name !== confirmName) return;
    if (!specialty) return;
    const pts = Number(points || 0);
    const newRow = {
      id: Date.now(),
      name,
      specialty,
      points: Number.isFinite(pts) ? pts : 0,
      expiryDate: expiryDate || new Date().toLocaleDateString('en-US'),
      image: QRSampleImage
    };
    setRows((prev) => [newRow, ...prev]);
    setIsOpen(false);
    resetForm();
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white border-0 shadow-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-2xl font-bold text-gray-900">QR Code List</CardTitle>
            <Button
              className="bg-gradient-to-r from-indigo-600 to-blue-500 text-white hover:from-indigo-700 hover:to-blue-600"
              onClick={() => setIsOpen(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add New QR
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-4 px-4 font-semibold text-gray-700">Name</th>
                  <th className="text-left py-4 px-4 font-semibold text-gray-700">Specialty</th>
                  <th className="text-center py-4 px-4 font-semibold text-gray-700">Points</th>
                  <th className="text-center py-4 px-4 font-semibold text-gray-700">Expiry Date</th>
                  <th className="text-center py-4 px-4 font-semibold text-gray-700">Image</th>
                  <th className="text-center py-4 px-4 font-semibold text-gray-700">Action</th>
                </tr>
              </thead>
              <tbody>
                {currentData.map((item) => (
                  <tr key={item.id} className="border-b table-hover">
                    <td className="py-4 px-4">
                      <div className="max-w-md">
                        <p className="text-sm text-gray-900 break-all">{item.name}</p>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="text-sm text-gray-600">{item.specialty}</span>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span className="text-sm font-medium">{item.points}</span>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span className="text-sm text-gray-600">{item.expiryDate}</span>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <div className="flex justify-center">
                        <div className="w-8 h-8 bg-gray-100 border border-gray-300 flex items-center justify-center text-xs">
                          <Image src={item.image} alt="QR Code" width={32} height={32} />
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
          />
        </CardContent>
      </Card>

      {/* Create QR Dialog */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-5xl p-0">
          <div className="p-6">
            <DialogHeader className="mb-4">
              <DialogTitle className="text-2xl font-bold">Create QR Code</DialogTitle>
            </DialogHeader>
            <div className="border-b mb-6" />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Left form fields */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">QR Code Name</label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter QR Code Name"
                    className="w-full h-11 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Confirm QR Code Name</label>
                  <input
                    value={confirmName}
                    onChange={(e) => setConfirmName(e.target.value)}
                    placeholder="Re-enter QR Code Name"
                    className="w-full h-11 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Pick a Specialty</label>
                  <div className="relative">
                    <select
                      value={specialty}
                      onChange={(e) => setSpecialty(e.target.value)}
                      className="w-full h-11 appearance-none rounded-md border border-gray-300 pl-3 pr-9 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="" disabled>Choose specialty</option>
                      {specialties.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-gray-500" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Points</label>
                  <div className="relative">
                    <input
                      value={points}
                      onChange={(e) => setPoints(e.target.value)}
                      placeholder="Enter points"
                      className="w-full h-11 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Expiry Date</label>
                  <div className="relative">
                    <input
                      type="date"
                      value={expiryDate}
                      onChange={(e) => setExpiryDate(e.target.value)}
                      className="w-full h-11 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <Calendar className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-gray-500" />
                  </div>
                </div>
              </div>

              {/* Right upload area */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">QR Code Image</label>
                <div
                  onDrop={onDropFile}
                  onDragOver={(e) => e.preventDefault()}
                  className="h-[320px] rounded-md border border-dashed border-gray-300 bg-gray-50 flex items-center justify-center text-gray-600"
                >
                  <div className="text-center">
                    {imagePreview ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={imagePreview} alt="Preview" className="max-h-64 mx-auto rounded" />
                    ) : (
                      <>
                        <Upload className="w-6 h-6 mx-auto mb-2" />
                        <div className="text-sm">Drag and drop file here</div>
                      </>
                    )}
                    <div className="mt-3">
                      <label className="text-xs text-indigo-600 cursor-pointer">
                        <input type="file" accept="image/*" className="hidden" onChange={onPickFile} />
                        Or click to browse
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-4 mt-8">
              <Button
                variant="outline"
                className="border-gray-300 text-gray-700"
                onClick={() => { setIsOpen(false); resetForm(); }}
              >
                Cancel
              </Button>
              <Button
                className="bg-gradient-to-r from-indigo-600 to-blue-500 text-white hover:from-indigo-700 hover:to-blue-600"
                onClick={onSubmit}
              >
                Submit
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}