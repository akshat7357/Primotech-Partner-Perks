"use client";

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Users, Eye, FileText, Gift, TrendingUp, TrendingDown, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

const scanData = [
  { month: 'Jan', scans: 200 },
  { month: 'Feb', scans: 180 },
  { month: 'Mar', scans: 280 },
  { month: 'Apr', scans: 150 },
  { month: 'May', scans: 320 },
  { month: 'Jun', scans: 250 },
  { month: 'Jul', scans: 400 }
];

const userGrowthData = [
  { date: '1 Aug', users: 2100 },
  { date: '15 Aug', users: 2300 },
  { date: '25 Aug', users: 2420 },
  { date: '31 Aug', users: 2553 }
];

const scanCountData = [
  { month: 'Jan', count: 120 },
  { month: 'Feb', count: 150 },
  { month: 'Mar', count: 180 },
  { month: 'Apr', count: 220 },
  { month: 'May', count: 280 },
  { month: 'Jun', count: 320 },
  { month: 'Jul', count: 350 }
];

const posterEngagementData = [
  { specialty: 'Cardiology', totalPosters: 1250, avgScans: 4200, engagement: '78%' },
  { specialty: 'Dermatology', totalPosters: 980, avgScans: 3150, engagement: '72%' },
  { specialty: 'Pediatrics', totalPosters: 1600, avgScans: 5600, engagement: '85%' },
  { specialty: 'Orthopedics', totalPosters: 720, avgScans: 2050, engagement: '68%' }
];

const pendingApprovals = [
  { name: 'Tracy Blake', id: '3064', location: 'Ormond Beach, Omckan Office', avatar: 'TB' },
  { name: 'Heather', id: '3074', location: 'Pruden Family Clinic', avatar: 'H' },
  { name: 'Coffman', id: '3087', location: 'Cascade Healthcare Community', avatar: 'C' },
  { name: 'Renee Hubbard', id: '881', location: 'Middletown Medical Pc', avatar: 'RH' },
  { name: 'Brayleigh', id: '2818', location: 'Saint Francis Hospital, Muskogee', avatar: 'B' },
  { name: 'Jessica', id: '5685', location: 'Middletown Medical Pc', avatar: 'J' },
  { name: 'Betsy Morales', id: '8675', location: 'Palos Medical Group Specialty', avatar: 'BM' }
];

export function Dashboard() {
  return (
    <div className="space-y-6">
      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-white border-0 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Users</p>
                <p className="text-3xl font-bold text-gray-900">2,553</p>
                <div className="flex items-center mt-2">
                  <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                  <span className="text-sm text-green-600">+35 From Last Month</span>
                </div>
              </div>
              <div className="p-3 bg-blue-50 rounded-full">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-0 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Scans</p>
                <p className="text-3xl font-bold text-gray-900">377</p>
                <div className="flex items-center mt-2">
                  <TrendingDown className="w-4 h-4 text-red-500 mr-1" />
                  <span className="text-sm text-red-600">-15 From Last Month</span>
                </div>
              </div>
              <div className="p-3 bg-purple-50 rounded-full">
                <Eye className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-0 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Posters</p>
                <p className="text-3xl font-bold text-gray-900">135</p>
                <div className="flex items-center mt-2">
                  <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                  <span className="text-sm text-green-600">+4 From Last Month</span>
                </div>
              </div>
              <div className="p-3 bg-green-50 rounded-full">
                <FileText className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-0 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Redemptions</p>
                <p className="text-3xl font-bold text-gray-900">1533</p>
                <div className="flex items-center mt-2">
                  <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                  <span className="text-sm text-green-600">+26 From Last Month</span>
                </div>
              </div>
              <div className="p-3 bg-orange-50 rounded-full">
                <Gift className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Scans Chart */}
          <Card className="bg-white border-0 shadow-sm">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-semibold">Scans</CardTitle>
                <Select defaultValue="month">
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="month">Month</SelectItem>
                    <SelectItem value="week">Week</SelectItem>
                    <SelectItem value="year">Year</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={scanData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis 
                      dataKey="month" 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: '#666' }}
                    />
                    <YAxis 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: '#666' }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="scans" 
                      stroke="#8B5CF6" 
                      strokeWidth={3}
                      dot={{ fill: '#8B5CF6', strokeWidth: 2, r: 4 }}
                      activeDot={{ r: 6, stroke: '#8B5CF6', strokeWidth: 2 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Poster Engagement Table */}
          <Card className="bg-white border-0 shadow-sm">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-semibold">Poster Engagement</CardTitle>
                <Select defaultValue="month">
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="month">Month</SelectItem>
                    <SelectItem value="week">Week</SelectItem>
                    <SelectItem value="year">Year</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-2 font-medium text-gray-600">Specialty</th>
                      <th className="text-center py-3 px-2 font-medium text-gray-600">Total Posters</th>
                      <th className="text-center py-3 px-2 font-medium text-gray-600">Avg Scans per Poster</th>
                      <th className="text-center py-3 px-2 font-medium text-gray-600">Engagement Rate (%)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {posterEngagementData.map((row, index) => (
                      <tr key={index} className="border-b table-hover">
                        <td className="py-4 px-2 font-medium">{row.specialty}</td>
                        <td className="py-4 px-2 text-center">{row.totalPosters.toLocaleString()}</td>
                        <td className="py-4 px-2 text-center">{row.avgScans.toLocaleString()}</td>
                        <td className="py-4 px-2 text-center">{row.engagement}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* US Map Placeholder */}
          <Card className="bg-white border-0 shadow-sm">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-semibold">Poster Coverage Map</CardTitle>
                <Select defaultValue="month">
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="month">Month</SelectItem>
                    <SelectItem value="week">Week</SelectItem>
                    <SelectItem value="year">Year</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-80 bg-gradient-to-br from-purple-100 to-blue-100 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <div className="w-20 h-20 bg-purple-200 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-purple-600 text-2xl">🗺️</span>
                  </div>
                  <p className="text-gray-600">US Coverage Map</p>
                  <p className="text-sm text-gray-500 mt-1">Interactive map coming soon</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Pending Approvals */}
          <Card className="bg-white border-0 shadow-sm">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-semibold">Pending Approvals</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {pendingApprovals.map((user, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Avatar className="w-10 h-10">
                        <AvatarFallback className="bg-purple-100 text-purple-600 text-sm">
                          {user.avatar}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-sm">{user.name} - {user.id}</p>
                        <p className="text-xs text-gray-600">{user.location}</p>
                      </div>
                    </div>
                    <div className="flex space-x-1">
                      <Button size="sm" variant="ghost" className="w-8 h-8 p-0">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      </Button>
                      <Button size="sm" variant="ghost" className="w-8 h-8 p-0">
                        <XCircle className="w-4 h-4 text-red-600" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Total Users Chart */}
          <Card className="bg-white border-0 shadow-sm">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-semibold">Total Users</CardTitle>
              <div className="flex items-center">
                <span className="text-2xl font-bold">2,553</span>
                <div className="flex items-center ml-2">
                  <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                  <span className="text-sm text-green-600">+35 From Last Month</span>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={userGrowthData}>
                    <Line 
                      type="monotone" 
                      dataKey="users" 
                      stroke="#3B82F6" 
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Scan Count Chart */}
          <Card className="bg-white border-0 shadow-sm">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-semibold">Scan Count</CardTitle>
                <Select defaultValue="month">
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="month">Month</SelectItem>
                    <SelectItem value="week">Week</SelectItem>
                    <SelectItem value="year">Year</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={scanCountData}>
                    <Bar 
                      dataKey="count" 
                      fill="#8B5CF6" 
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}