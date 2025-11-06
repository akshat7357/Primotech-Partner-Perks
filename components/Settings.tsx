"use client";

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function Settings() {
  return (
    <div className="space-y-6">
      <Card className="bg-white border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-gray-900">Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-20">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-gray-600 text-3xl">⚙️</span>
            </div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">Application Settings</h3>
            <p className="text-gray-500">This section will contain application configuration options.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}