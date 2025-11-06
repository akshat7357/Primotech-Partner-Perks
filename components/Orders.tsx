"use client";

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useState } from 'react';
import { Pagination } from '@/components/Pagination';

const ordersData = [
  {
    id: 1,
    orderId: 'RA250128-3248095-27',
    orderDate: '09/01/2025',
    lid: '87697',
    name: 'Kristine Callahan',
    email: 'callakrost@gmail.com',
    points: 340,
    amount: '$34'
  },
  {
    id: 2,
    orderId: 'RA250127-3246347-67',
    orderDate: '09/01/2025',
    lid: '426165',
    name: 'Tara Mullen',
    email: 'tarakmullen@icloud.com',
    points: 330,
    amount: '$33'
  },
  {
    id: 3,
    orderId: 'RA250121-3236397-52',
    orderDate: '08/25/2025',
    lid: '66344',
    name: 'terese Mittler',
    email: 'tessa512@yahoo.com',
    points: 50,
    amount: '$5'
  },
  {
    id: 4,
    orderId: 'RA250121-3236397-12',
    orderDate: '08/23/2025',
    lid: '248789',
    name: 'Marcy stone',
    email: 'marcy.stone@fmc-na.com',
    points: 100,
    amount: '$10'
  },
  {
    id: 5,
    orderId: 'RA250113-3220085-74',
    orderDate: '08/22/2025',
    lid: '257078',
    name: 'Marcos Trevino',
    email: 'marcos_trevino75@yahoo.com',
    points: 100,
    amount: '$10'
  },
  {
    id: 6,
    orderId: 'RA250113-3220085-27',
    orderDate: '08/20/2025',
    lid: '74210',
    name: 'Lindsey Killion',
    email: 'lindsey.killion@orlandohealth.com',
    points: 100,
    amount: '$10'
  }
];

export function Orders() {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const totalItems = ordersData.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentData = ordersData.slice(startIndex, endIndex);

  return (
    <div className="space-y-6">
      <Card className="bg-white border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-gray-900">Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-4 px-4 font-semibold text-gray-700">Order ID</th>
                  <th className="text-center py-4 px-4 font-semibold text-gray-700">Order Date</th>
                  <th className="text-center py-4 px-4 font-semibold text-gray-700">LID</th>
                  <th className="text-left py-4 px-4 font-semibold text-gray-700">Name</th>
                  <th className="text-left py-4 px-4 font-semibold text-gray-700">Email</th>
                  <th className="text-center py-4 px-4 font-semibold text-gray-700">Points</th>
                  <th className="text-center py-4 px-4 font-semibold text-gray-700">Amount</th>
                </tr>
              </thead>
              <tbody>
                {currentData.map((item) => (
                  <tr key={item.id} className="border-b table-hover">
                    <td className="py-4 px-4 font-medium text-blue-600">{item.orderId}</td>
                    <td className="py-4 px-4 text-center text-gray-600">{item.orderDate}</td>
                    <td className="py-4 px-4 text-center text-gray-600">{item.lid}</td>
                    <td className="py-4 px-4 text-gray-900">{item.name}</td>
                    <td className="py-4 px-4 text-gray-600">{item.email}</td>
                    <td className="py-4 px-4 text-center font-medium">{item.points}</td>
                    <td className="py-4 px-4 text-center font-medium text-green-600">{item.amount}</td>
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