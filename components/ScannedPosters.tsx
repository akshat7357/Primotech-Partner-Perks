"use client";

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useState } from 'react';
import { Pagination } from '@/components/Pagination';

const scannedPostersData = [
  {
    id: 1,
    name: 'CapreiaDavis',
    userId: '3034',
    lid: '461554',
    qrCodeName: 'physiciansweekly-pwp-24JGI-B15-HIV12/?lid=461554&poster_code=GI-B15-HIV12',
    specialty: 'Rheumatology',
    scanDate: '09/04/2025',
    points: 10
  },
  {
    id: 2,
    name: 'Lavida',
    userId: '4054',
    lid: '35296',
    qrCodeName: 'physiciansweekly-pwp-25JNN-W4-OWL07/?lid=35296&poster_code=NN-W4-OWL07',
    specialty: 'Rheumatology',
    scanDate: '09/03/2025',
    points: 10
  },
  {
    id: 3,
    name: 'Joseph',
    userId: '2818',
    lid: '189808',
    qrCodeName: 'physiciansweekly-pwp-25JNN-W2-OWL01/?lid=189808&poster_code=NN-W2-OWL01',
    specialty: 'Pediatrics',
    scanDate: '09/02/2025',
    points: 10
  },
  {
    id: 4,
    name: 'MeganGriffith',
    userId: '3009',
    lid: '57161',
    qrCodeName: 'physiciansweekly-pwp-24JVI/C1-HIV11/?lid=57161&poster_code=VI/C1-HIV11',
    specialty: 'Orthopedics',
    scanDate: '09/02/2025',
    points: 10
  },
  {
    id: 5,
    name: 'KimberlyVin',
    userId: '3180',
    lid: '35296',
    qrCodeName: 'physiciansweekly-pwp-25JNN-W4-OWL07/?lid=35296&poster_code=NN-W4-OWL07',
    specialty: 'Neurology',
    scanDate: '09/01/2025',
    points: 10
  },
  {
    id: 6,
    name: 'PauletteBell',
    userId: '2822',
    lid: '35296',
    qrCodeName: 'physiciansweekly-pwp-25JNN-W4-OWL07/?lid=35296&poster_code=NN-W4-OWL07',
    specialty: 'Oncology',
    scanDate: '09/01/2025',
    points: 10
  }
];

export function ScannedPosters() {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const totalItems = scannedPostersData.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentData = scannedPostersData.slice(startIndex, endIndex);

  return (
    <div className="space-y-6">
      <Card className="bg-white border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-gray-900">Scanned Posters List</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-4 px-4 font-semibold text-gray-700">Name</th>
                  <th className="text-center py-4 px-4 font-semibold text-gray-700">User ID</th>
                  <th className="text-center py-4 px-4 font-semibold text-gray-700">LID</th>
                  <th className="text-left py-4 px-4 font-semibold text-gray-700">QR Code Name</th>
                  <th className="text-center py-4 px-4 font-semibold text-gray-700">Specialty</th>
                  <th className="text-center py-4 px-4 font-semibold text-gray-700">Scan Date</th>
                  <th className="text-center py-4 px-4 font-semibold text-gray-700">Points</th>
                </tr>
              </thead>
              <tbody>
                {currentData.map((item) => (
                  <tr key={item.id} className="border-b table-hover">
                    <td className="py-4 px-4 font-medium">{item.name}</td>
                    <td className="py-4 px-4 text-center text-gray-600">{item.userId}</td>
                    <td className="py-4 px-4 text-center text-gray-600">{item.lid}</td>
                    <td className="py-4 px-4">
                      <div className="max-w-xs">
                        <p className="text-sm text-gray-600 break-all">{item.qrCodeName}</p>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-center text-gray-600">{item.specialty}</td>
                    <td className="py-4 px-4 text-center text-gray-600">{item.scanDate}</td>
                    <td className="py-4 px-4 text-center font-medium">{item.points}</td>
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
    </div>
  );
}