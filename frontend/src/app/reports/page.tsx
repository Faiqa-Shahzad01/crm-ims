
'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert, Box, Button, Card, CardContent, Chip, CircularProgress,
  Divider, Grid, Stack, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, TextField, Typography,
  Paper
} from '@mui/material';

import {
  Refresh, Download, TrendingUp, ShoppingCart,
  Inventory2, WarningAmber, AccountBalanceWallet
} from '@mui/icons-material';

import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, PieChart, Pie, Cell,
  Legend
} from 'recharts';

import DashboardLayout from '@/components/Layout/DashboardLayout';
import ProtectedRoute from '@/components/Auth/ProtectedRoute';
import api from '@/lib/api';

interface Product {
  id: number;
  sku?: string;
  name?: string;
  cost?: number | string | null;
  reorder_level?: number;
  is_active?: boolean;
}

interface OrderItem {
  quantity?: number | string;
  total?: number | string;
  product?: Product;
}

interface SalesOrder {
  id: number;
  order_number?: string;
  order_date?: string;
  created_at?: string;
  status?: string;
  total?: number | string;
  customer?: {
    company_name?: string;
  };
  items?: OrderItem[];
}

interface InventoryRecord {
  id: number;
  product_id: number;
  warehouse_id: number;
  quantity?: number | string;
  reserved_quantity?: number | string;
  product?: Product;
  warehouse?: {
    id?: number;
    name?: string;
  };
}

interface ReportData {
  orders: SalesOrder[];
  products: Product[];
  inventory: InventoryRecord[];
}

const COLORS = [
  '#5275DA',
  '#16A085',
  '#F0A13B',
  '#8E65CF',
  '#E76F80',
  '#28A9C5'
];

const money = (value: number) =>
  `PKR ${value.toLocaleString('en-PK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;

const numberValue = (value: unknown): number => {
  const result = Number(value ?? 0);
  return Number.isFinite(result) ? result : 0;
};

const orderDate = (order: SalesOrder) =>
  String(order.order_date || order.created_at || '').slice(0, 10);

const statusText = (status?: string) =>
  String(status || 'unknown').replace(/_/g, ' ').toUpperCase();

async function fetchAll<T>(
  endpoint: string,
  pageSize: number
): Promise<T[]> {
  const results: T[] = [];
  let skip = 0;

  while (true) {
    const response = await api.get<T[]>(endpoint, {
      params: { skip, limit: pageSize }
    });

    if (!Array.isArray(response.data)) {
      throw new Error(`Invalid list response from ${endpoint}`);
    }

    results.push(...response.data);

    if (response.data.length < pageSize) break;

    skip += pageSize;
  }

  return results;
}

function downloadCSV(
  filename: string,
  headers: string[],
  rows: (string | number)[][]
) {
  const escape = (value: string | number) =>
    `"${String(value ?? '').replace(/"/g, '""')}"`;

  const csv = [
    headers.map(escape).join(','),
    ...rows.map(row => row.map(escape).join(','))
  ].join('\r\n');

  const blob = new Blob(['\uFEFF' + csv], {
    type: 'text/csv;charset=utf-8;'
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = filename;
  link.click();

  URL.revokeObjectURL(url);
}

function MetricCard({
  title,
  value,
  subtitle,
  icon,
  color
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ReactNode;
  color: string;
}) {
  return (
    <Card
      elevation={0}
      sx={{
        border: '1px solid #E8ECF3',
        borderRadius: 3,
        height: '100%',
        transition: '0.2s',
        '&:hover': {
          transform: 'translateY(-3px)',
          boxShadow: '0 8px 24px rgba(20,40,80,0.08)'
        }
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
        >
          <Box>
            <Typography color="text.secondary" variant="body2">
              {title}
            </Typography>

            <Typography
              variant="h5"
              fontWeight={800}
              sx={{ mt: 1, color: '#202B3C' }}
            >
              {value}
            </Typography>

            <Typography
              variant="caption"
              color="text.secondary"
            >
              {subtitle}
            </Typography>
          </Box>

          <Box
            sx={{
              backgroundColor: `${color}16`,
              color,
              width: 48,
              height: 48,
              borderRadius: 2.5,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center'
            }}
          >
            {icon}
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}

function ChartCard({
  title,
  subtitle,
  children
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <Card
      elevation={0}
      sx={{
        border: '1px solid #E8ECF3',
        borderRadius: 3,
        height: '100%'
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
        <Typography variant="h6" fontWeight={700}>
          {title}
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mb: 3 }}
        >
          {subtitle}
        </Typography>

        {children}
      </CardContent>
    </Card>
  );
}

export default function ReportsPage() {
  const [data, setData] = useState<ReportData>({
    orders: [],
    products: [],
    inventory: []
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const [orders, products, inventoryResponse] =
        await Promise.all([
          fetchAll<SalesOrder>('/orders', 100),
          fetchAll<Product>('/products', 1000),
          api.get<InventoryRecord[]>('/inventory')
        ]);

      if (!Array.isArray(inventoryResponse.data)) {
        throw new Error('Invalid inventory response.');
      }

      setData({
        orders,
        products,
        inventory: inventoryResponse.data
      });
    } catch (err) {
      console.error('Reports loading error:', err);
      setError(
        'Unable to load reports. Please check your backend connection and try again.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  const filteredOrders = useMemo(() => {
    return data.orders.filter(order => {
      const date = orderDate(order);

      if (startDate && (!date || date < startDate)) return false;
      if (endDate && (!date || date > endDate)) return false;

      return true;
    });
  }, [data.orders, startDate, endDate]);

  const salesMetrics = useMemo(() => {
    const delivered = filteredOrders.filter(
      o => String(o.status).toLowerCase() === 'delivered'
    );

    const open = filteredOrders.filter(o =>
      ['pending', 'confirmed', 'processing', 'shipped'].includes(
        String(o.status).toLowerCase()
      )
    );

    const revenue = delivered.reduce(
      (sum, o) => sum + numberValue(o.total),
      0
    );

    return {
      totalOrders: filteredOrders.length,
      revenue,
      openValue: open.reduce(
        (sum, o) => sum + numberValue(o.total),
        0
      ),
      averageOrderValue: delivered.length
        ? revenue / delivered.length
        : 0,
      cancelled: filteredOrders.filter(
        o => String(o.status).toLowerCase() === 'cancelled'
      ).length
    };
  }, [filteredOrders]);

  const monthlySales = useMemo(() => {
    const months: {
      key: string;
      month: string;
      revenue: number;
      orders: number;
    }[] = [];

    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - i,
        1
      );

      const key = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, '0')}`;

      months.push({
        key,
        month: date.toLocaleString('en-US', {
          month: 'short'
        }),
        revenue: 0,
        orders: 0
      });
    }

    filteredOrders.forEach(order => {
      const date = orderDate(order);
      const key = date.slice(0, 7);
      const month = months.find(m => m.key === key);

      if (month) {
        month.orders += 1;

        if (String(order.status).toLowerCase() === 'delivered') {
          month.revenue += numberValue(order.total);
        }
      }
    });

    return months;
  }, [filteredOrders]);

  const statusData = useMemo(() => {
    const counts: Record<string, number> = {};

    filteredOrders.forEach(order => {
      const status = String(order.status || 'unknown');
      counts[status] = (counts[status] || 0) + 1;
    });

    return Object.entries(counts).map(([name, value]) => ({
      name: statusText(name),
      value
    }));
  }, [filteredOrders]);

  const topProducts = useMemo(() => {
    const totals: Record<string, number> = {};

    filteredOrders.forEach(order => {
      if (String(order.status).toLowerCase() !== 'delivered') return;

      (order.items || []).forEach(item => {
        const name = item.product?.name || 'Unknown Product';
        totals[name] = (totals[name] || 0) + numberValue(item.total);
      });
    });

    return Object.entries(totals)
      .map(([name, revenue]) => ({ name, revenue }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 7);
  }, [filteredOrders]);

  const inventoryMetrics = useMemo(() => {
    const productIds = new Set<number>();

    let stockValue = 0;
    let availableQuantity = 0;
    let lowStock = 0;

    data.inventory.forEach(item => {
      if (item.product_id) productIds.add(item.product_id);

      const quantity = numberValue(item.quantity);
      const reserved = numberValue(item.reserved_quantity);
      const available = Math.max(quantity - reserved, 0);
      const cost = numberValue(item.product?.cost);
      const reorder = numberValue(item.product?.reorder_level);

      availableQuantity += available;
      stockValue += available * cost;

      if (reorder > 0 && quantity <= reorder) lowStock += 1;
    });

    return {
      activeProducts: data.products.filter(
        p => p.is_active !== false
      ).length,
      productsWithStock: productIds.size,
      stockValue,
      availableQuantity,
      lowStock
    };
  }, [data]);

  const warehouseChart = useMemo(() => {
    const values: Record<string, number> = {};

    data.inventory.forEach(item => {
      const name = item.warehouse?.name || 'Unknown Warehouse';
      const quantity = numberValue(item.quantity);
      const reserved = numberValue(item.reserved_quantity);
      const available = Math.max(quantity - reserved, 0);
      const cost = numberValue(item.product?.cost);

      values[name] = (values[name] || 0) + available * cost;
    });

    return Object.entries(values)
      .map(([name, stockValue]) => ({ name, stockValue }))
      .sort((a, b) => b.stockValue - a.stockValue);
  }, [data.inventory]);

  const lowStockRecords = useMemo(() => {
    return data.inventory.filter(item => {
      const reorder = numberValue(item.product?.reorder_level);
      return reorder > 0 &&
        numberValue(item.quantity) <= reorder;
    });
  }, [data.inventory]);

  const exportSales = () => {
    downloadCSV(
      'CRM-IMS-Sales-Report.csv',
      ['Order Number', 'Date', 'Customer', 'Status', 'Total PKR'],
      filteredOrders.map(o => [
        o.order_number || o.id,
        orderDate(o),
        o.customer?.company_name || '',
        o.status || '',
        numberValue(o.total).toFixed(2)
      ])
    );
  };

  const exportInventory = () => {
    downloadCSV(
      'CRM-IMS-Inventory-Report.csv',
      ['SKU', 'Product', 'Warehouse', 'On Hand', 'Reserved', 'Available', 'Cost', 'Stock Value PKR'],
      data.inventory.map(item => {
        const quantity = numberValue(item.quantity);
        const reserved = numberValue(item.reserved_quantity);
        const available = Math.max(quantity - reserved, 0);
        const cost = numberValue(item.product?.cost);

        return [
          item.product?.sku || '',
          item.product?.name || '',
          item.warehouse?.name || '',
          quantity,
          reserved,
          available,
          cost,
          (available * cost).toFixed(2)
        ];
      })
    );
  };

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <Box sx={{ pb: 4 }}>
          {/* PAGE HEADER */}

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            spacing={2}
            mb={3}
          >
            <Box>
              <Typography variant="h4" fontWeight={800}>
                Business Analytics
              </Typography>

              <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                Monitor sales performance and inventory operations.
              </Typography>
            </Box>

            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={() => void loadReports()}
              disabled={loading}
            >
              Refresh Data
            </Button>
          </Stack>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          {loading ? (
            <Stack alignItems="center" spacing={2} sx={{ py: 10 }}>
              <CircularProgress />
              <Typography color="text.secondary">
                Loading business analytics...
              </Typography>
            </Stack>
          ) : (
            <Stack spacing={4}>
              {/* KPI CARDS */}

              <Grid container spacing={2.5}>
                <Grid item xs={12} sm={6} lg={3}>
                  <MetricCard
                    title="Delivered Revenue"
                    value={money(salesMetrics.revenue)}
                    subtitle="Completed sales only"
                    icon={<AccountBalanceWallet />}
                    color="#5275DA"
                  />
                </Grid>

                <Grid item xs={12} sm={6} lg={3}>
                  <MetricCard
                    title="Total Orders"
                    value={String(salesMetrics.totalOrders)}
                    subtitle="Selected date range"
                    icon={<ShoppingCart />}
                    color="#16A085"
                  />
                </Grid>

                <Grid item xs={12} sm={6} lg={3}>
                  <MetricCard
                    title="Average Order Value"
                    value={money(salesMetrics.averageOrderValue)}
                    subtitle="Delivered orders only"
                    icon={<TrendingUp />}
                    color="#8E65CF"
                  />
                </Grid>

                <Grid item xs={12} sm={6} lg={3}>
                  <MetricCard
                    title="Low Stock Records"
                    value={String(inventoryMetrics.lowStock)}
                    subtitle="At or below reorder level"
                    icon={<WarningAmber />}
                    color="#E29A38"
                  />
                </Grid>
              </Grid>

              {/* SALES REPORT */}

              <Box>
                <Stack
                  direction={{ xs: 'column', md: 'row' }}
                  justifyContent="space-between"
                  alignItems={{ xs: 'flex-start', md: 'center' }}
                  spacing={2}
                  mb={2}
                >
                  <Box>
                    <Typography variant="h5" fontWeight={800}>
                      Sales Performance
                    </Typography>

                    <Typography variant="body2" color="text.secondary">
                      Revenue, orders and sales status analysis.
                    </Typography>
                  </Box>

                  <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={1}
                  >
                    <TextField
                      label="From"
                      type="date"
                      size="small"
                      value={startDate}
                      onChange={e => setStartDate(e.target.value)}
                      InputLabelProps={{ shrink: true }}
                    />

                    <TextField
                      label="To"
                      type="date"
                      size="small"
                      value={endDate}
                      onChange={e => setEndDate(e.target.value)}
                      InputLabelProps={{ shrink: true }}
                    />

                    <Button
                      variant="contained"
                      startIcon={<Download />}
                      onClick={exportSales}
                      disabled={!filteredOrders.length}
                    >
                      Export CSV
                    </Button>
                  </Stack>
                </Stack>

                <Grid container spacing={2.5}>
                  <Grid item xs={12} lg={8}>
                    <ChartCard
                      title="Monthly Revenue"
                      subtitle="Delivered sales revenue over the last six months"
                    >
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart
                          data={monthlySales}
                          margin={{ top: 10, right: 10, left: 15, bottom: 5 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" vertical={false} />
                          <XAxis dataKey="month" />
                          <YAxis
                            tickFormatter={value =>
                              `${(Number(value) / 1000).toFixed(0)}K`
                            }
                          />
                          <Tooltip
                            formatter={(value: any) => money(Number(value))}
                          />
                          <Bar
                            dataKey="revenue"
                            name="Delivered Revenue"
                            fill="#5275DA"
                            radius={[7, 7, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </ChartCard>
                  </Grid>

                  <Grid item xs={12} lg={4}>
                    <ChartCard
                      title="Order Status"
                      subtitle="Distribution of sales orders"
                    >
                      {statusData.length ? (
                        <ResponsiveContainer width="100%" height={300}>
                          <PieChart>
                            <Pie
                              data={statusData}
                              dataKey="value"
                              nameKey="name"
                              cx="50%"
                              cy="45%"
                              innerRadius={65}
                              outerRadius={105}
                              paddingAngle={3}
                            >
                              {statusData.map((entry, index) => (
                                <Cell
                                  key={entry.name}
                                  fill={COLORS[index % COLORS.length]}
                                />
                              ))}
                            </Pie>

                            <Tooltip />
                            <Legend verticalAlign="bottom" />
                          </PieChart>
                        </ResponsiveContainer>
                      ) : (
                        <Typography color="text.secondary" sx={{ py: 8 }}>
                          No order data available.
                        </Typography>
                      )}
                    </ChartCard>
                  </Grid>

                  <Grid item xs={12} lg={7}>
                    <ChartCard
                      title="Top-Selling Products"
                      subtitle="Revenue generated by delivered order items"
                    >
                      {topProducts.length ? (
                        <ResponsiveContainer width="100%" height={300}>
                          <BarChart
                            data={topProducts}
                            layout="vertical"
                            margin={{ left: 15, right: 20 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                            <XAxis
                              type="number"
                              tickFormatter={v =>
                                `${(Number(v) / 1000).toFixed(0)}K`
                              }
                            />
                            <YAxis
                              type="category"
                              dataKey="name"
                              width={125}
                              tick={{ fontSize: 11 }}
                            />
                            <Tooltip
                              formatter={(value: any) => money(Number(value))}
                            />
                            <Bar
                              dataKey="revenue"
                              name="Revenue"
                              fill="#16A085"
                              radius={[0, 6, 6, 0]}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      ) : (
                        <Typography color="text.secondary" sx={{ py: 8 }}>
                          No delivered product sales available.
                        </Typography>
                      )}
                    </ChartCard>
                  </Grid>

                  <Grid item xs={12} lg={5}>
                    <ChartCard
                      title="Order Summary"
                      subtitle="Current order financial overview"
                    >
                      <Stack spacing={2} sx={{ py: 1 }}>
                        <Box>
                          <Typography color="text.secondary" variant="body2">
                            Delivered Revenue
                          </Typography>
                          <Typography variant="h5" fontWeight={800}>
                            {money(salesMetrics.revenue)}
                          </Typography>
                        </Box>

                        <Divider />

                        <Box>
                          <Typography color="text.secondary" variant="body2">
                            Open Order Value
                          </Typography>
                          <Typography variant="h5" fontWeight={800}>
                            {money(salesMetrics.openValue)}
                          </Typography>
                        </Box>

                        <Divider />

                        <Stack direction="row" justifyContent="space-between">
                          <Typography color="text.secondary">
                            Cancelled Orders
                          </Typography>
                          <Chip
                            label={salesMetrics.cancelled}
                            color="error"
                            size="small"
                          />
                        </Stack>

                        <Stack direction="row" justifyContent="space-between">
                          <Typography color="text.secondary">
                            Total Products
                          </Typography>
                          <Typography fontWeight={700}>
                            {data.products.length}
                          </Typography>
                        </Stack>
                      </Stack>
                    </ChartCard>
                  </Grid>
                </Grid>
              </Box>

              <Divider />

              {/* INVENTORY REPORT */}

              <Box>
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  justifyContent="space-between"
                  alignItems={{ xs: 'flex-start', sm: 'center' }}
                  spacing={2}
                  mb={2}
                >
                  <Box>
                    <Typography variant="h5" fontWeight={800}>
                      Inventory Analytics
                    </Typography>

                    <Typography variant="body2" color="text.secondary">
                      Stock availability, warehouse valuation and reorder monitoring.
                    </Typography>
                  </Box>

                  <Button
                    variant="contained"
                    startIcon={<Download />}
                    onClick={exportInventory}
                    disabled={!data.inventory.length}
                  >
                    Export Inventory CSV
                  </Button>
                </Stack>

                <Grid container spacing={2.5} sx={{ mb: 2.5 }}>
                  <Grid item xs={12} sm={6} md={3}>
                    <MetricCard
                      title="Active Products"
                      value={String(inventoryMetrics.activeProducts)}
                      subtitle="Active product catalogue"
                      icon={<Inventory2 />}
                      color="#5275DA"
                    />
                  </Grid>

                  <Grid item xs={12} sm={6} md={3}>
                    <MetricCard
                      title="Products with Stock"
                      value={String(inventoryMetrics.productsWithStock)}
                      subtitle="Products in warehouses"
                      icon={<Inventory2 />}
                      color="#16A085"
                    />
                  </Grid>

                  <Grid item xs={12} sm={6} md={3}>
                    <MetricCard
                      title="Available Quantity"
                      value={inventoryMetrics.availableQuantity.toLocaleString('en-PK', {
                        maximumFractionDigits: 3
                      })}
                      subtitle="After reserved stock"
                      icon={<TrendingUp />}
                      color="#8E65CF"
                    />
                  </Grid>

                  <Grid item xs={12} sm={6} md={3}>
                    <MetricCard
                      title="Estimated Stock Value"
                      value={money(inventoryMetrics.stockValue)}
                      subtitle="Available quantity × product cost"
                      icon={<AccountBalanceWallet />}
                      color="#E29A38"
                    />
                  </Grid>
                </Grid>

                <Grid container spacing={2.5}>
                  <Grid item xs={12} lg={7}>
                    <ChartCard
                      title="Warehouse Stock Value"
                      subtitle="Estimated available inventory value by warehouse"
                    >
                      {warehouseChart.length ? (
                        <ResponsiveContainer width="100%" height={300}>
                          <BarChart
                            data={warehouseChart}
                            layout="vertical"
                            margin={{ left: 20, right: 20 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                            <XAxis
                              type="number"
                              tickFormatter={v =>
                                `${(Number(v) / 1000).toFixed(0)}K`
                              }
                            />
                            <YAxis
                              type="category"
                              dataKey="name"
                              width={115}
                            />
                            <Tooltip
                              formatter={(value: any) => money(Number(value))}
                            />
                            <Bar
                              dataKey="stockValue"
                              name="Stock Value"
                              fill="#5275DA"
                              radius={[0, 6, 6, 0]}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      ) : (
                        <Typography color="text.secondary" sx={{ py: 8 }}>
                          No warehouse inventory records available.
                        </Typography>
                      )}
                    </ChartCard>
                  </Grid>

                  <Grid item xs={12} lg={5}>
                    <ChartCard
                      title="Inventory Health"
                      subtitle="Stock monitoring summary"
                    >
                      <Stack spacing={2.5} sx={{ py: 1 }}>
                        <Stack direction="row" justifyContent="space-between">
                          <Typography color="text.secondary">
                            Inventory Records
                          </Typography>
                          <Typography fontWeight={700}>
                            {data.inventory.length}
                          </Typography>
                        </Stack>

                        <Stack direction="row" justifyContent="space-between">
                          <Typography color="text.secondary">
                            Low-stock Records
                          </Typography>
                          <Chip
                            label={inventoryMetrics.lowStock}
                            color={inventoryMetrics.lowStock ? 'warning' : 'success'}
                            size="small"
                          />
                        </Stack>

                        <Divider />

                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            Available Stock Value
                          </Typography>

                          <Typography variant="h5" fontWeight={800} sx={{ mt: 1 }}>
                            {money(inventoryMetrics.stockValue)}
                          </Typography>
                        </Box>

                        <Alert severity="info">
                          Stock value is an estimate based on product cost and available inventory. It is not an accounting valuation.
                        </Alert>
                      </Stack>
                    </ChartCard>
                  </Grid>
                </Grid>

                {/* LOW STOCK TABLE */}

                <Card
                  elevation={0}
                  sx={{
                    mt: 2.5,
                    border: '1px solid #E8ECF3',
                    borderRadius: 3
                  }}
                >
                  <CardContent>
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                      mb={2}
                    >
                      <Box>
                        <Typography variant="h6" fontWeight={700}>
                          Low Stock Monitoring
                        </Typography>

                        <Typography color="text.secondary" variant="body2">
                          Products at or below their configured reorder level.
                        </Typography>
                      </Box>

                      <Chip
                        icon={<WarningAmber />}
                        label={`${lowStockRecords.length} Records`}
                        color={lowStockRecords.length ? 'warning' : 'success'}
                      />
                    </Stack>

                    <TableContainer component={Paper} elevation={0}>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>SKU</TableCell>
                            <TableCell>Product</TableCell>
                            <TableCell>Warehouse</TableCell>
                            <TableCell align="right">On Hand</TableCell>
                            <TableCell align="right">Reorder Level</TableCell>
                            <TableCell>Status</TableCell>
                          </TableRow>
                        </TableHead>

                        <TableBody>
                          {lowStockRecords.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={6} align="center">
                                No low-stock records found.
                              </TableCell>
                            </TableRow>
                          ) : (
                            lowStockRecords.map(item => (
                              <TableRow
                                key={`${item.product_id}-${item.warehouse_id}`}
                                hover
                              >
                                <TableCell>
                                  {item.product?.sku || '—'}
                                </TableCell>

                                <TableCell>
                                  {item.product?.name || 'Unknown Product'}
                                </TableCell>

                                <TableCell>
                                  {item.warehouse?.name || '—'}
                                </TableCell>

                                <TableCell align="right">
                                  {numberValue(item.quantity)}
                                </TableCell>

                                <TableCell align="right">
                                  {numberValue(item.product?.reorder_level)}
                                </TableCell>

                                <TableCell>
                                  <Chip
                                    color="warning"
                                    size="small"
                                    label="Reorder Required"
                                  />
                                </TableCell>
                              </TableRow>
                            ))
                          )}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </CardContent>
                </Card>
              </Box>

              {/* RECENT ORDERS */}

              <Card
                elevation={0}
                sx={{
                  border: '1px solid #E8ECF3',
                  borderRadius: 3
                }}
              >
                <CardContent>
                  <Typography variant="h6" fontWeight={700} mb={2}>
                    Recent Sales Orders
                  </Typography>

                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Order Number</TableCell>
                          <TableCell>Date</TableCell>
                          <TableCell>Customer</TableCell>
                          <TableCell>Status</TableCell>
                          <TableCell align="right">Total (PKR)</TableCell>
                        </TableRow>
                      </TableHead>

                      <TableBody>
                        {filteredOrders.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={5} align="center">
                              No sales orders found.
                            </TableCell>
                          </TableRow>
                        ) : (
                          filteredOrders.slice(0, 8).map(order => (
                            <TableRow key={order.id} hover>
                              <TableCell>
                                {order.order_number || `#${order.id}`}
                              </TableCell>

                              <TableCell>
                                {orderDate(order) || '—'}
                              </TableCell>

                              <TableCell>
                                {order.customer?.company_name || '—'}
                              </TableCell>

                              <TableCell>
                                <Chip
                                  label={statusText(order.status)}
                                  size="small"
                                  color={
                                    order.status === 'delivered'
                                      ? 'success'
                                      : order.status === 'cancelled'
                                      ? 'error'
                                      : 'info'
                                  }
                                />
                              </TableCell>

                              <TableCell align="right">
                                {money(numberValue(order.total))}
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </CardContent>
              </Card>
            </Stack>
          )}
        </Box>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
