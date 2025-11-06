"use client";

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function Redemption() {
  return (
    <div className="space-y-6">
      <Card className="bg-white border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-gray-900">Redemption</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-20">
            <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-purple-600 text-3xl">🎁</span>
            </div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">Redemption Management</h3>
            <p className="text-gray-500">This section will contain redemption-related features and data.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}