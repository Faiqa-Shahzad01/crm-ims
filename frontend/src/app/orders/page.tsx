'use client';

import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  CircularProgress,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Grid,
  Alert,
  Select,
  FormControl,
  InputLabel,
  Divider,
  InputAdornment,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';
import {
  Visibility as VisibilityIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  Remove as RemoveIcon,
} from '@mui/icons-material';
import DashboardLayout from '@/components/Layout/DashboardLayout';
import ProtectedRoute from '@/components/Auth/ProtectedRoute';
import api from '@/lib/api';

interface Order {
  id: number;
  order_number: string;
  customer_id: number;
  customer?: {
    company_name: string;
    email?: string;
    phone?: string;
    address?: string;
    city?: string;
    country?: string;
  };
  order_date: string;
  status: string;
  subtotal?: number | string;
  tax?: number | string;
  discount?: number | string;
  total: number | string;
  shipping_address?: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
  items?: Array<{
    product?: {
      name: string;
      sku?: string;
    };
    quantity: number;
    unit_price: number | string;
    discount: number | string;
    total: number | string;
  }>;
}

interface Customer {
  id: number;
  company_name: string;
}

interface Product {
  id: number;
  name: string;
  sku: string;
  price: number | string;
  unit?: string;
  length_mm?: number;
  width_mm?: number;
}

interface OrderItem {
  product_id: number;
  quantity: number | string;  // Quantity (in m² or pieces, depending on quantity_unit).
  quantity_unit: 'sqm' | 'piece';  // Unit of measure: m² or pieces.
  unit_price: number;  // Price per m²
  discount: number;
  warehouse_id?: number;
}

interface Warehouse {
  id: number;
  name: string;
  code: string;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [viewDialog, setViewDialog] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    customer_id: '',
    warehouse_id: '',
    shipping_address: '',
    notes: '',
    discount: '0',
  });
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);

  useEffect(() => {
    fetchOrders();
    fetchCustomers();
    fetchProducts();
    fetchWarehouses();
  }, []);

  const fetchWarehouses = async () => {
    try {
      const response = await api.get('/warehouses?limit=1000');
      setWarehouses(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error fetching warehouses:', error);
    }
  };

  const fetchOrders = async () => {
    try {
      const response = await api.get('/orders');
      setOrders(Array.isArray(response.data) ? response.data : []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching orders:', error);
      setLoading(false);
    }
  };

  const fetchCustomers = async () => {
    try {
      const response = await api.get('/customers?limit=100');
      setCustomers(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error fetching customers:', error);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await api.get('/products?limit=100');
      setProducts(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const handleOpenDialog = () => {
    setOpenDialog(true);
    setError('');
    setFormData({
      customer_id: '',
      warehouse_id: '',
      shipping_address: '',
      notes: '',
      discount: '0',
    });
    setOrderItems([]);
  };

  const handleViewOrder = async (order: Order) => {
    try {
      const response = await api.get(`/orders/${order.id}`);
      setSelectedOrder(response.data);
      setViewDialog(true);
    } catch (error) {
      console.error('Error fetching order details:', error);
    }
  };

  const handleUpdateStatus = async (orderId: number, newStatus: string, warehouseId?: number) => {
    try {
      await api.put(`/orders/${orderId}/status`, {
        status: newStatus,
        warehouse_id: warehouseId || undefined,
      });
      fetchOrders();
      if (viewDialog) {
        const response = await api.get(`/orders/${orderId}`);
        setSelectedOrder(response.data);
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || 'Failed to update the order status.';
      alert(errorMsg);
    }
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setError('');
  };

  const handleAddItem = () => {
    setOrderItems([...orderItems, { product_id: 0, quantity: 1, quantity_unit: 'sqm', unit_price: 0, discount: 0 }]);
  };

  const handleRemoveItem = (index: number) => {
    setOrderItems(orderItems.filter((_, i) => i !== index));
  };

  // Calculate the area of one tile in m².
  const calculateTileArea = (length_mm?: number, width_mm?: number): number => {
    if (!length_mm || !width_mm) return 0;
    return (length_mm * width_mm) / 1000000; // Convert mm² to m².
  };

  // Calculate the number of tiles per 1 m².
  const calculateTilesPerSqm = (length_mm?: number, width_mm?: number): number => {
    const area = calculateTileArea(length_mm, width_mm);
    if (area === 0) return 0;
    return 1 / area;
  };

  const handleItemChange = (index: number, field: keyof OrderItem, value: any) => {
    const updated = [...orderItems];
    const item = updated[index];
    const product = products.find(p => p.id === item.product_id);

    // Handle unit changes and automatically recalculate the quantity.
    if (field === 'quantity_unit' && product && product.length_mm && product.width_mm) {
      const currentQuantity = parseFloat(String(item.quantity)) || 0;
      const tilesPerSqm = calculateTilesPerSqm(product.length_mm, product.width_mm);

      if (tilesPerSqm > 0) {
        if (value === 'sqm' && item.quantity_unit === 'piece') {
          // Convert pieces to m²: quantity_m2 = quantity_pieces / pieces_per_m2.
          const areaPerTile = calculateTileArea(product.length_mm, product.width_mm);
          updated[index].quantity = (currentQuantity * areaPerTile).toFixed(3);
        } else if (value === 'piece' && item.quantity_unit === 'sqm') {
          // Convert m² to pieces: quantity_pieces = quantity_m2 × pieces_per_m2.
          updated[index].quantity = Math.round(currentQuantity * tilesPerSqm);
        }
      }
      updated[index][field] = value;
    } else if (field === 'quantity_unit') {
      // If dimensions are not specified, only change the unit.
      updated[index][field] = value;
    } else {
      updated[index] = { ...updated[index], [field]: value };
    }

    // Auto-fill unit_price when product is selected (price is always per m²)
    if (field === 'product_id' && value) {
      const product = products.find(p => p.id === value);
      if (product) {
        const price = typeof product.price === 'number' ? product.price : parseFloat(product.price) || 0;
        updated[index].unit_price = price; // Price per m²
        // Set the default unit of measure.
        if (!updated[index].quantity_unit) {
          updated[index].quantity_unit = 'sqm';
        }
      }
    }

    setOrderItems(updated);
  };

  const handleSubmit = async () => {
    try {
      setError('');

      if (!formData.customer_id) {
        setError('Select a customer.');
        return;
      }

      if (orderItems.length === 0) {
        setError('Add at least one product.');
        return;
      }

      if (!formData.warehouse_id) {
        setError('Select a warehouse.');
        return;
      }

      const submitData = {
        customer_id: parseInt(formData.customer_id),
        warehouse_id: parseInt(formData.warehouse_id),
        items: orderItems.map(item => {
          // If the unit is pieces, convert the quantity to m² before sending it to the server.
          let quantity = typeof item.quantity === 'number' ? item.quantity : parseFloat(String(item.quantity)) || 0;
          if (item.quantity_unit === 'piece') {
            const product = products.find(p => p.id === item.product_id);
            if (product && product.length_mm && product.width_mm) {
              // Convert pieces to m²: quantity_m2 = quantity_pieces × area_per_tile.
              const areaPerTile = calculateTileArea(product.length_mm, product.width_mm);
              quantity = quantity * areaPerTile;
            }
          }
          return {
            product_id: item.product_id,
            quantity: quantity, // Always send m² to the server.
            unit_price: typeof item.unit_price === 'number' ? item.unit_price : parseFloat(String(item.unit_price)) || 0, // Price per m²
            discount: item.discount || 0,
            warehouse_id: item.warehouse_id || parseInt(formData.warehouse_id),
          };
        }),
        shipping_address: formData.shipping_address || undefined,
        notes: formData.notes || undefined,
        discount: parseFloat(formData.discount) || 0,
      };

      await api.post('/orders', submitData);
      handleCloseDialog();
      fetchOrders();
    } catch (err: any) {
      console.error('Error creating order:', err.response?.data);
      const errorMsg = err.response?.data?.detail || err.response?.data?.error || 'Failed to create the order.';
      setError(Array.isArray(errorMsg) ? JSON.stringify(errorMsg) : errorMsg);
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending': return 'Pending';
      case 'confirmed': return 'Confirmed';
      case 'processing': return 'Processing';
      case 'shipped': return 'Shipped';
      case 'delivered': return 'Delivered';
      case 'cancelled': return 'Cancelled';
      default: return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'success';
      case 'pending': return 'warning';
      case 'processing': return 'info';
      case 'shipped': return 'primary';
      case 'delivered': return 'success';
      case 'cancelled': return 'error';
      default: return 'default';
    }
  };

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <Box>
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'stretch', sm: 'center' }, mb: 3, gap: 2 }}>
            <Typography variant="h4" fontWeight="bold" sx={{ fontSize: { xs: '1.5rem', sm: '2rem' } }}>Orders</Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleOpenDialog}
              sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', width: { xs: '100%', sm: 'auto' } }}
            >
              Create Order
            </Button>
          </Box>

          <TableContainer
            component={Paper}
            elevation={2}
            sx={{
              overflowX: 'auto',
              '& .MuiTableCell-root': {
                fontSize: { xs: '0.75rem', sm: '0.875rem' },
                padding: { xs: '8px', sm: '16px' }
              }
            }}
          >
            <Table sx={{ minWidth: 650 }}>
              <TableHead>
                <TableRow sx={{ bgcolor: 'grey.100' }}>
                  <TableCell><strong>Order Number</strong></TableCell>
                  <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}><strong>Date</strong></TableCell>
                  <TableCell><strong>Status</strong></TableCell>
                  <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}><strong>Total</strong></TableCell>
                  <TableCell><strong>Actions</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      <CircularProgress />
                    </TableCell>
                  </TableRow>
                ) : orders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      No orders found.
                    </TableCell>
                  </TableRow>
                ) : (
                  orders.map((order) => {
                    const total = typeof order.total === 'number' ? order.total : parseFloat(order.total) || 0;
                    return (
                      <TableRow key={order.id} hover>
                        <TableCell>{order.order_number}</TableCell>
                        <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>{new Date(order.order_date).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <Chip
                            label={getStatusLabel(order.status)}
                            color={getStatusColor(order.status) as any}
                            size="small"
                          />
                        </TableCell>
                        <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>{total.toFixed(2)} PKR</TableCell>
                        <TableCell>
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => handleViewOrder(order)}
                          >
                            <VisibilityIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <Dialog
            open={openDialog}
            onClose={handleCloseDialog}
            maxWidth="md"
            fullWidth
            PaperProps={{
              sx: {
                m: { xs: 1, sm: 2 },
                maxHeight: { xs: '95vh', sm: '90vh' }
              }
            }}
          >
            <DialogTitle>Create New Order</DialogTitle>
            <DialogContent>
              {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {error}
                </Alert>
              )}
              <Grid container spacing={2} sx={{ mt: 1 }}>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth required>
                    <InputLabel>Customer</InputLabel>
                    <Select
                      value={formData.customer_id}
                      onChange={(e) => setFormData({ ...formData, customer_id: e.target.value })}
                      label="Customer"
                    >
                      {customers.map((customer) => (
                        <MenuItem key={customer.id} value={customer.id.toString()}>
                          {customer.company_name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth required>
                    <InputLabel>Warehouse</InputLabel>
                    <Select
                      value={formData.warehouse_id}
                      onChange={(e) => setFormData({ ...formData, warehouse_id: e.target.value })}
                      label="Warehouse"
                    >
                      {warehouses.map((warehouse) => (
                        <MenuItem key={warehouse.id} value={warehouse.id.toString()}>
                          {warehouse.name} ({warehouse.code})
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="h6">Products</Typography>
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<AddIcon />}
                      onClick={handleAddItem}
                    >
                      Add Product
                    </Button>
                  </Box>

                  {orderItems.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                      No products yet. Click "Add Product" to get started.
                    </Typography>
                  ) : (
                    <Box sx={{ maxHeight: 400, overflow: 'auto' }}>
                      {orderItems.map((item, index) => {
                        const product = products.find(p => p.id === item.product_id);
                        return (
                          <Paper key={index} sx={{ p: 2, mb: 2 }}>
                            <Grid container spacing={2} alignItems="center">
                              <Grid item xs={12} sm={5}>
                                <FormControl fullWidth required>
                                  <InputLabel>Product</InputLabel>
                                  <Select
                                    value={item.product_id}
                                    onChange={(e) => handleItemChange(index, 'product_id', parseInt(String(e.target.value)))}
                                    label="Product"
                                  >
                                    {products.map((prod) => (
                                      <MenuItem key={prod.id} value={prod.id}>
                                        {prod.name} ({prod.sku})
                                      </MenuItem>
                                    ))}
                                  </Select>
                                </FormControl>
                              </Grid>
                              <Grid item xs={12} sm={3}>
                                <Box>
                                  <Box sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Typography variant="body2" sx={{ minWidth: 60 }}>Unit:</Typography>
                                    <ToggleButtonGroup
                                      value={item.quantity_unit || 'sqm'}
                                      exclusive
                                      onChange={(e, newValue) => {
                                        if (newValue !== null) {
                                          handleItemChange(index, 'quantity_unit', newValue);
                                        }
                                      }}
                                      size="small"
                                    >
                                      <ToggleButton value="sqm">m²</ToggleButton>
                                      <ToggleButton value="piece">pcs</ToggleButton>
                                    </ToggleButtonGroup>
                                  </Box>
                                  <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                                    {(() => {
                                      if (item.quantity_unit === 'sqm') {
                                        const areaPerTile = product && product.length_mm && product.width_mm
                                          ? calculateTileArea(product.length_mm, product.width_mm)
                                          : 0;
                                        return (
                                          <IconButton
                                            onClick={() => {
                                              const currentValue = parseFloat(String(item.quantity)) || 0;
                                              const newValue = currentValue - areaPerTile;
                                              const roundedValue = newValue >= 0
                                                ? (Math.round(newValue / areaPerTile) * areaPerTile).toFixed(3)
                                                : '0';
                                              handleItemChange(index, 'quantity', roundedValue);
                                            }}
                                            disabled={areaPerTile === 0}
                                            sx={{ mt: 1 }}
                                            title="Decrease by the area of one tile."
                                            color="error"
                                            size="small"
                                          >
                                            <RemoveIcon />
                                          </IconButton>
                                        );
                                      } else {
                                        return (
                                          <IconButton
                                            onClick={() => {
                                              const currentValue = parseFloat(String(item.quantity)) || 0;
                                              const newValue = Math.max(0, Math.round(currentValue) - 1);
                                              handleItemChange(index, 'quantity', newValue.toString());
                                            }}
                                            sx={{ mt: 1 }}
                                            title="Decrease by 1 piece."
                                            color="error"
                                            size="small"
                                          >
                                            <RemoveIcon />
                                          </IconButton>
                                        );
                                      }
                                    })()}
                                    <TextField
                                      fullWidth
                                      label="Quantity"
                                      type="number"
                                      value={item.quantity}
                                      onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                                      onBlur={(e) => {
                                        // Round automatically to a multiple of one tile area when the field loses focus.
                                        if (item.quantity_unit === 'sqm' && product && product.length_mm && product.width_mm) {
                                          const areaPerTile = calculateTileArea(product.length_mm, product.width_mm);
                                          const inputValue = parseFloat(e.target.value) || 0;
                                          if (areaPerTile > 0 && inputValue > 0) {
                                            const tiles = Math.round(inputValue / areaPerTile);
                                            const roundedValue = (tiles * areaPerTile).toFixed(3);
                                            handleItemChange(index, 'quantity', roundedValue);
                                          }
                                        }
                                      }}
                                      required
                                      inputProps={{
                                        step: item.quantity_unit === 'sqm' ? '0.001' : '1',
                                        min: '0'
                                      }}
                                      InputProps={{
                                        endAdornment: (
                                          <InputAdornment position="end">
                                            {item.quantity_unit === 'sqm' ? 'm²' : 'pcs'}
                                          </InputAdornment>
                                        )
                                      }}
                                    />
                                    {(() => {
                                      if (item.quantity_unit === 'sqm') {
                                        const areaPerTile = product && product.length_mm && product.width_mm
                                          ? calculateTileArea(product.length_mm, product.width_mm)
                                          : 0;
                                        return (
                                          <IconButton
                                            onClick={() => {
                                              const currentValue = parseFloat(String(item.quantity)) || 0;
                                              const newValue = currentValue + areaPerTile;
                                              const roundedValue = (Math.round(newValue / areaPerTile) * areaPerTile).toFixed(3);
                                              handleItemChange(index, 'quantity', roundedValue);
                                            }}
                                            disabled={areaPerTile === 0}
                                            sx={{ mt: 1 }}
                                            title="Increase by the area of one tile."
                                            color="primary"
                                            size="small"
                                          >
                                            <AddIcon />
                                          </IconButton>
                                        );
                                      } else {
                                        return (
                                          <IconButton
                                            onClick={() => {
                                              const currentValue = parseFloat(String(item.quantity)) || 0;
                                              const newValue = Math.round(currentValue) + 1;
                                              handleItemChange(index, 'quantity', newValue.toString());
                                            }}
                                            sx={{ mt: 1 }}
                                            title="Increase by 1 piece."
                                            color="primary"
                                            size="small"
                                          >
                                            <AddIcon />
                                          </IconButton>
                                        );
                                      }
                                    })()}
                                  </Box>
                                  {product && product.length_mm && product.width_mm && (
                                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                                      Area per tile: {calculateTileArea(product.length_mm, product.width_mm).toFixed(2)} m² |
                                      Pieces per 1 m²: {calculateTilesPerSqm(product.length_mm, product.width_mm).toFixed(2)}
                                    </Typography>
                                  )}
                                </Box>
                              </Grid>
                              <Grid item xs={12} sm={2}>
                                <TextField
                                  fullWidth
                                  label="Price"
                                  type="number"
                                  value={item.unit_price}
                                  onChange={(e) => handleItemChange(index, 'unit_price', parseFloat(e.target.value) || 0)}
                                  required
                                  inputProps={{ step: '0.01', min: '0' }}
                                  helperText="PKR/m²"
                                />
                              </Grid>
                              <Grid item xs={12} sm={2}>
                                <TextField
                                  fullWidth
                                  label="Discount"
                                  type="number"
                                  value={item.discount}
                                  onChange={(e) => handleItemChange(index, 'discount', parseFloat(e.target.value) || 0)}
                                  inputProps={{ step: '0.01', min: '0' }}
                                  helperText="PKR"
                                />
                              </Grid>
                              <Grid item xs={12} sm={1}>
                                <IconButton
                                  color="error"
                                  onClick={() => handleRemoveItem(index)}
                                  size="small"
                                >
                                  <DeleteIcon />
                                </IconButton>
                              </Grid>
                              <Grid item xs={12}>
                                <Typography variant="body2" color="text.secondary">
                                  {(() => {
                                    // Convert the quantity to m² for the total calculation.
                                    let quantityInSqm = parseFloat(String(item.quantity)) || 0;
                                    if (item.quantity_unit === 'piece' && product && product.length_mm && product.width_mm) {
                                      // For pieces: quantity_m2 = quantity_pieces × area_per_tile.
                                      const areaPerTile = calculateTileArea(product.length_mm, product.width_mm);
                                      quantityInSqm = quantityInSqm * areaPerTile;
                                    }
                                    const total = (item.unit_price * quantityInSqm) - (item.discount || 0);
                                    return `Total: ${total.toFixed(2)} PKR${item.quantity_unit === 'piece' ? ` (${quantityInSqm.toFixed(3)} m²)` : ''}`;
                                  })()}
                                </Typography>
                              </Grid>
                            </Grid>
                          </Paper>
                        );
                      })}
                    </Box>
                  )}
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Shipping Address"
                    value={formData.shipping_address}
                    onChange={(e) => setFormData({ ...formData, shipping_address: e.target.value })}
                    multiline
                    rows={2}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Order Discount"
                    type="number"
                    value={formData.discount}
                    onChange={(e) => setFormData({ ...formData, discount: e.target.value })}
                    inputProps={{ step: '0.01', min: '0' }}
                    helperText="PKR"
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Notes"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    multiline
                    rows={2}
                  />
                </Grid>
              </Grid>
            </DialogContent>
            <DialogActions sx={{ flexDirection: { xs: 'column-reverse', sm: 'row' }, gap: { xs: 1, sm: 0 }, px: { xs: 2, sm: 3 }, pb: { xs: 2, sm: 2 } }}>
              <Button
                onClick={handleCloseDialog}
                fullWidth={false}
                sx={{ width: { xs: '100%', sm: 'auto' } }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                variant="contained"
                fullWidth={false}
                sx={{ width: { xs: '100%', sm: 'auto' } }}
              >
                Create Order
              </Button>
            </DialogActions>
          </Dialog>

          {/* View Order Dialog */}
          <Dialog
            open={viewDialog}
            onClose={() => setViewDialog(false)}
            maxWidth="md"
            fullWidth
            PaperProps={{
              sx: {
                m: { xs: 1, sm: 2 },
                maxHeight: { xs: '95vh', sm: '90vh' }
              }
            }}
          >
            <DialogTitle>
              Order {selectedOrder?.order_number}
            </DialogTitle>
            <DialogContent>
              {selectedOrder && (
                <Box sx={{ mt: 2 }}>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <Typography variant="h6" sx={{ mb: 2 }}>General Information</Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">Order Number</Typography>
                      <Typography variant="body1" fontWeight="bold">
                        {selectedOrder.order_number}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">Order Date</Typography>
                      <Typography variant="body1">
                        {new Date(selectedOrder.order_date).toLocaleDateString('ru-RU')}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">Status</Typography>
                      <Chip
                        label={getStatusLabel(selectedOrder.status)}
                        color={getStatusColor(selectedOrder.status) as any}
                        size="small"
                        sx={{ mt: 0.5 }}
                      />
                    </Grid>
                    {selectedOrder.created_at && (
                      <Grid item xs={12} sm={6}>
                        <Typography variant="body2" color="text.secondary">Created At</Typography>
                        <Typography variant="body1">
                          {new Date(selectedOrder.created_at).toLocaleString('ru-RU')}
                        </Typography>
                      </Grid>
                    )}

                    <Grid item xs={12}>
                      <Divider sx={{ my: 2 }} />
                      <Typography variant="h6" sx={{ mb: 2 }}>Customer Information</Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">Company Name</Typography>
                      <Typography variant="body1" fontWeight="medium">
                        {selectedOrder.customer?.company_name || 'Not specified'}
                      </Typography>
                    </Grid>
                    {selectedOrder.customer?.email && (
                      <Grid item xs={12} sm={6}>
                        <Typography variant="body2" color="text.secondary">Email</Typography>
                        <Typography variant="body1">
                          {selectedOrder.customer.email}
                        </Typography>
                      </Grid>
                    )}
                    {selectedOrder.customer?.phone && (
                      <Grid item xs={12} sm={6}>
                        <Typography variant="body2" color="text.secondary">Phone</Typography>
                        <Typography variant="body1">
                          {selectedOrder.customer.phone}
                        </Typography>
                      </Grid>
                    )}
                    {selectedOrder.customer?.address && (
                      <Grid item xs={12}>
                        <Typography variant="body2" color="text.secondary">Address</Typography>
                        <Typography variant="body1">
                          {selectedOrder.customer.address}
                          {selectedOrder.customer.city && `, ${selectedOrder.customer.city}`}
                          {selectedOrder.customer.country && `, ${selectedOrder.customer.country}`}
                        </Typography>
                      </Grid>
                    )}

                    {selectedOrder.shipping_address && (
                      <>
                        <Grid item xs={12}>
                          <Divider sx={{ my: 2 }} />
                          <Typography variant="h6" sx={{ mb: 2 }}>Shipping Address</Typography>
                        </Grid>
                        <Grid item xs={12}>
                          <Typography variant="body1">
                            {selectedOrder.shipping_address}
                          </Typography>
                        </Grid>
                      </>
                    )}
                    {selectedOrder.items && selectedOrder.items.length > 0 && (
                      <>
                        <Grid item xs={12}>
                          <Divider sx={{ my: 2 }} />
                          <Typography variant="h6" sx={{ mb: 1 }}>Products</Typography>
                        </Grid>
                        <Grid item xs={12}>
                          <TableContainer component={Paper} variant="outlined">
                            <Table size="small">
                              <TableHead>
                                <TableRow sx={{ bgcolor: 'grey.100' }}>
                                  <TableCell><strong>Product</strong></TableCell>
                                  <TableCell><strong>SKU</strong></TableCell>
                                  <TableCell align="right"><strong>Quantity</strong></TableCell>
                                  <TableCell align="right"><strong>Unit Price</strong></TableCell>
                                  <TableCell align="right"><strong>Discount</strong></TableCell>
                                  <TableCell align="right"><strong>Total</strong></TableCell>
                                </TableRow>
                              </TableHead>
                              <TableBody>
                                {selectedOrder.items.map((item: any, index: number) => (
                                  <TableRow key={index} hover>
                                    <TableCell>{item.product?.name || '-'}</TableCell>
                                    <TableCell>{item.product?.sku || '-'}</TableCell>
                                    <TableCell align="right">{item.quantity}</TableCell>
                                    <TableCell align="right">{parseFloat(item.unit_price || '0').toFixed(2)} PKR</TableCell>
                                    <TableCell align="right">{parseFloat(item.discount || '0').toFixed(2)} PKR</TableCell>
                                    <TableCell align="right"><strong>{parseFloat(item.total || '0').toFixed(2)} PKR</strong></TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          </TableContainer>
                        </Grid>
                      </>
                    )}

                    <Grid item xs={12}>
                      <Divider sx={{ my: 2 }} />
                      <Typography variant="h6" sx={{ mb: 2 }}>Financial Summary</Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">Subtotal</Typography>
                      <Typography variant="body1">
                        {typeof selectedOrder.subtotal === 'number'
                          ? selectedOrder.subtotal.toFixed(2)
                          : parseFloat(selectedOrder.subtotal?.toString() || '0').toFixed(2)} PKR
                      </Typography>
                    </Grid>
                    {selectedOrder.tax && parseFloat(selectedOrder.tax.toString()) > 0 && (
                      <Grid item xs={12} sm={6}>
                        <Typography variant="body2" color="text.secondary">Tax</Typography>
                        <Typography variant="body1">
                          {typeof selectedOrder.tax === 'number'
                            ? selectedOrder.tax.toFixed(2)
                            : parseFloat(selectedOrder.tax.toString() || '0').toFixed(2)} PKR
                        </Typography>
                      </Grid>
                    )}
                    {selectedOrder.discount && parseFloat(selectedOrder.discount.toString()) > 0 && (
                      <Grid item xs={12} sm={6}>
                        <Typography variant="body2" color="text.secondary">Discount</Typography>
                        <Typography variant="body1" color="error">
                          - {typeof selectedOrder.discount === 'number'
                            ? selectedOrder.discount.toFixed(2)
                            : parseFloat(selectedOrder.discount.toString() || '0').toFixed(2)} PKR
                        </Typography>
                      </Grid>
                    )}
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary" fontWeight="bold">Total</Typography>
                      <Typography variant="h6" color="primary">
                        {typeof selectedOrder.total === 'number'
                          ? selectedOrder.total.toFixed(2)
                          : parseFloat(selectedOrder.total || '0').toFixed(2)} PKR
                      </Typography>
                    </Grid>

                    {selectedOrder.notes && (
                      <>
                        <Grid item xs={12}>
                          <Divider sx={{ my: 2 }} />
                          <Typography variant="h6" sx={{ mb: 1 }}>Notes</Typography>
                        </Grid>
                        <Grid item xs={12}>
                          <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50' }}>
                            <Typography variant="body2" style={{ whiteSpace: 'pre-wrap' }}>
                              {selectedOrder.notes}
                            </Typography>
                          </Paper>
                        </Grid>
                      </>
                    )}

                    <Grid item xs={12}>
                      <Divider sx={{ my: 2 }} />
                      <Typography variant="h6" sx={{ mb: 1 }}>Status Management</Typography>
                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        {selectedOrder.status !== 'confirmed' && (
                          <Button
                            variant="outlined"
                            color="success"
                            size="small"
                            onClick={() => handleUpdateStatus(selectedOrder.id, 'confirmed')}
                          >
                            Confirm
                          </Button>
                        )}
                        {selectedOrder.status !== 'processing' && selectedOrder.status !== 'shipped' && selectedOrder.status !== 'delivered' && (
                          <Button
                            variant="outlined"
                            color="info"
                            size="small"
                            onClick={() => handleUpdateStatus(selectedOrder.id, 'processing')}
                          >
                            Processing
                          </Button>
                        )}
                        {selectedOrder.status !== 'shipped' && selectedOrder.status !== 'delivered' && (
                          <Button
                            variant="outlined"
                            color="primary"
                            size="small"
                            onClick={() => {
                              const warehouseId = warehouses.length > 0 ? warehouses[0].id : undefined;
                              handleUpdateStatus(selectedOrder.id, 'shipped', warehouseId);
                            }}
                          >
                            Shipped
                          </Button>
                        )}
                        {selectedOrder.status !== 'delivered' && (
                          <Button
                            variant="outlined"
                            color="success"
                            size="small"
                            onClick={() => {
                              const warehouseId = warehouses.length > 0 ? warehouses[0].id : undefined;
                              handleUpdateStatus(selectedOrder.id, 'delivered', warehouseId);
                            }}
                          >
                            Delivered
                          </Button>
                        )}
                        {selectedOrder.status !== 'cancelled' && (
                          <Button
                            variant="outlined"
                            color="error"
                            size="small"
                            onClick={() => {
                              if (window.confirm('Are you sure you want to cancel this order?')) {
                                handleUpdateStatus(selectedOrder.id, 'cancelled');
                              }
                            }}
                          >
                            Cancel Order
                          </Button>
                        )}
                      </Box>
                    </Grid>
                  </Grid>
                </Box>
              )}
            </DialogContent>
            <DialogActions sx={{ px: { xs: 2, sm: 3 }, pb: { xs: 2, sm: 2 } }}>
              <Button
                onClick={() => setViewDialog(false)}
                variant="contained"
                fullWidth={false}
                sx={{ width: { xs: '100%', sm: 'auto' } }}
              >
                Close
              </Button>
            </DialogActions>
          </Dialog>
        </Box>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
