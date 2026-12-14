'use client';

import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  CircularProgress,
  Alert,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  IconButton,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  InputAdornment,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  Add as AddIcon,
  Remove as RemoveIcon,
} from '@mui/icons-material';
import DashboardLayout from '@/components/Layout/DashboardLayout';
import ProtectedRoute from '@/components/Auth/ProtectedRoute';
import api from '@/lib/api';

interface InventoryItem {
  id: number;
  product_id: number;
  warehouse_id: number;
  quantity: number;
  reserved_quantity: number;
  product?: {
    name: string;
    sku: string;
  };
  warehouse?: {
    name: string;
  };
}

interface Product {
  id: number;
  name: string;
  sku: string;
  length_mm?: number;
  width_mm?: number;
}

interface Warehouse {
  id: number;
  name: string;
}

export default function InventoryPage() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [viewDialog, setViewDialog] = useState(false);
  const [viewingItem, setViewingItem] = useState<InventoryItem | null>(null);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    product_id: '',
    warehouse_id: '',
    quantity: '0',
    reserved_quantity: '0',
    adjustment_type: 'set',
    adjustment_quantity: '0',
    quantity_unit: 'sqm' as 'sqm' | 'piece',  // Unit used for adjustment_quantity.
  });

  useEffect(() => {
    fetchInventory();
    fetchProducts();
    fetchWarehouses();
  }, []);

  const fetchInventory = async () => {
    try {
      const response = await api.get('/inventory');
      setInventory(Array.isArray(response.data) ? response.data : []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching inventory:', error);
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await api.get('/products?limit=1000');
      setProducts(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const fetchWarehouses = async () => {
    try {
      // Try new warehouses endpoint first
      const response = await api.get('/warehouses?limit=1000');
      setWarehouses(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error fetching warehouses:', error);
      // Fallback: try old endpoint
      try {
        const response = await api.get('/inventory/warehouses');
        setWarehouses(Array.isArray(response.data) ? response.data : []);
      } catch (fallbackError) {
        console.error('Error fetching warehouses from inventory:', fallbackError);
        // Last fallback: get warehouses from inventory items
        try {
          const response = await api.get('/inventory');
          const inventoryData = Array.isArray(response.data) ? response.data : [];
          const uniqueWarehouses = Array.from(
            new Map(
              inventoryData
                .filter((item: any) => item.warehouse)
                .map((item: any) => [item.warehouse.id, item.warehouse])
            ).values()
          ) as Warehouse[];
          setWarehouses(uniqueWarehouses);
        } catch (lastError) {
          console.error('Error fetching warehouses from inventory items:', lastError);
        }
      }
    }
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

  const handleOpenDialog = (item: InventoryItem) => {
    setEditingItem(item);
    setFormData({
      product_id: item.product_id.toString(),
      warehouse_id: item.warehouse_id.toString(),
      quantity: item.quantity.toString(),
      reserved_quantity: item.reserved_quantity.toString(),
      adjustment_type: 'set',
      adjustment_quantity: item.quantity.toString(),
      quantity_unit: 'sqm', // Default unit is m².
    });
    setOpenDialog(true);
    setError('');
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingItem(null);
    setError('');
  };

  const handleSubmit = async () => {
    try {
      setError('');

      if (!editingItem) {
        setError('No record selected for editing.');
        return;
      }

      // Update existing inventory using PUT endpoint
      // Convert adjustment_quantity to m² when pieces are selected.
      let adjustmentQuantity = parseFloat(formData.adjustment_quantity) || 0;
      if (formData.quantity_unit === 'piece') {
        const product = products.find(p => p.id === parseInt(formData.product_id));
        if (product && product.length_mm && product.width_mm) {
          // Convert pieces to m²: quantity_m2 = quantity_pieces × area_per_tile.
          const areaPerTile = calculateTileArea(product.length_mm, product.width_mm);
          adjustmentQuantity = adjustmentQuantity * areaPerTile;
        }
      }

      const updateData: any = {
        product_id: parseInt(formData.product_id),
        warehouse_id: parseInt(formData.warehouse_id),
        reserved_quantity: parseFloat(formData.reserved_quantity) || 0,
        adjustment_type: formData.adjustment_type,
        adjustment_quantity: adjustmentQuantity, // Always send m² to the server.
      };
      await api.put(`/inventory/${editingItem.id}`, updateData);

      handleCloseDialog();
      fetchInventory();
    } catch (err: any) {
      console.error('Error saving inventory:', err.response?.data);
      const errorMsg = err.response?.data?.detail || err.response?.data?.error || 'Failed to save the inventory record.';
      setError(Array.isArray(errorMsg) ? JSON.stringify(errorMsg) : errorMsg);
    }
  };

  const handleView = (item: InventoryItem) => {
    setViewingItem(item);
    setViewDialog(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this record?')) {
      try {
        // Note: There's no delete endpoint, so we'll set quantity to 0
        const item = inventory.find(i => i.id === id);
        if (item) {
          await api.post('/inventory/adjust', {
            product_id: item.product_id,
            warehouse_id: item.warehouse_id,
            quantity: 0,
            type: 'set',
          });
          fetchInventory();
        }
      } catch (error) {
        console.error('Error deleting inventory:', error);
      }
    }
  };

  const getStockStatus = (quantity: number) => {
    if (quantity === 0) return { label: 'Out of Stock', color: 'error' as const };
    if (quantity < 10) return { label: 'Low Stock', color: 'warning' as const };
    return { label: 'In Stock', color: 'success' as const };
  };

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h4" fontWeight="bold">Inventory</Typography>
            <Typography variant="body2" color="text.secondary">
              Products are automatically added to warehouse inventory when purchase orders are received.
            </Typography>
          </Box>

          <TableContainer component={Paper} elevation={2}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: 'grey.100' }}>
                  <TableCell><strong>Product</strong></TableCell>
                  <TableCell><strong>SKU</strong></TableCell>
                  <TableCell><strong>Warehouse</strong></TableCell>
                  <TableCell><strong>Quantity</strong></TableCell>
                  <TableCell><strong>Reserved</strong></TableCell>
                  <TableCell><strong>Available</strong></TableCell>
                  <TableCell><strong>Status</strong></TableCell>
                  <TableCell><strong>Actions</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center">
                      <CircularProgress />
                    </TableCell>
                  </TableRow>
                ) : inventory.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center">
                      No warehouse inventory records found.
                    </TableCell>
                  </TableRow>
                ) : (
                  inventory.map((item) => {
                    const available = item.quantity - item.reserved_quantity;
                    const status = getStockStatus(item.quantity);
                    return (
                      <TableRow key={item.id} hover>
                        <TableCell>{item.product?.name || '-'}</TableCell>
                        <TableCell>{item.product?.sku || '-'}</TableCell>
                        <TableCell>{item.warehouse?.name || '-'}</TableCell>
                        <TableCell>{item.quantity}</TableCell>
                        <TableCell>{item.reserved_quantity}</TableCell>
                        <TableCell>{available}</TableCell>
                        <TableCell>
                          <Chip label={status.label} color={status.color} size="small" />
                        </TableCell>
                        <TableCell>
                          <IconButton
                            size="small"
                            onClick={() => handleView(item)}
                            color="info"
                            title="Viewer"
                          >
                            <VisibilityIcon />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => handleOpenDialog(item)}
                            color="primary"
                            title="Edit"
                          >
                            <EditIcon />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => handleDelete(item.id)}
                            color="error"
                            title="Delete"
                          >
                            <DeleteIcon />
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
            <DialogTitle>
              Adjust Warehouse Stock
            </DialogTitle>
            <DialogContent>
              {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {error}
                </Alert>
              )}
              <Grid container spacing={2} sx={{ mt: 1 }}>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>Product</InputLabel>
                    <Select
                      value={formData.product_id}
                      label="Product"
                      disabled
                    >
                      {products.map((product) => (
                        <MenuItem key={product.id} value={product.id.toString()}>
                          {product.name} ({product.sku})
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>Warehouse</InputLabel>
                    <Select
                      value={formData.warehouse_id}
                      label="Warehouse"
                      disabled
                    >
                      {warehouses.map((warehouse) => (
                        <MenuItem key={warehouse.id} value={warehouse.id.toString()}>
                          {warehouse.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="body2" color="text.secondary" mb={1}>
                    Current quantity: {formData.quantity}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>Adjustment Type</InputLabel>
                    <Select
                      value={formData.adjustment_type}
                      onChange={(e) => setFormData({ ...formData, adjustment_type: e.target.value })}
                      label="Adjustment Type"
                    >
                      <MenuItem value="add">Add</MenuItem>
                      <MenuItem value="subtract">Subtract</MenuItem>
                      <MenuItem value="set">Set</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Box>
                    <Box sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="body2" sx={{ minWidth: 60 }}>Unit:</Typography>
                      <ToggleButtonGroup
                        value={formData.quantity_unit || 'sqm'}
                        exclusive
                        onChange={(e, newValue) => {
                          if (newValue !== null) {
                            const product = products.find(p => p.id === parseInt(formData.product_id));
                            const currentQuantity = parseFloat(formData.adjustment_quantity) || 0;
                            let newQuantity = currentQuantity;

                            // Automatically recalculate quantities when the unit changes.
                            if (product && product.length_mm && product.width_mm) {
                              const tilesPerSqm = calculateTilesPerSqm(product.length_mm, product.width_mm);
                              const areaPerTile = calculateTileArea(product.length_mm, product.width_mm);

                              if (tilesPerSqm > 0) {
                                if (newValue === 'sqm' && formData.quantity_unit === 'piece') {
                                  // Convert pieces to m²: quantity_m2 = quantity_pieces × area_per_tile.
                                  newQuantity = currentQuantity * areaPerTile;
                                } else if (newValue === 'piece' && formData.quantity_unit === 'sqm') {
                                  // Convert m² to pieces: quantity_pieces = quantity_m2 × pieces_per_m2.
                                  newQuantity = Math.round(currentQuantity * tilesPerSqm);
                                }
                              }
                            }

                            setFormData({
                              ...formData,
                              quantity_unit: newValue,
                              adjustment_quantity: newQuantity.toFixed(3)
                            });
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
                        const product = products.find(p => p.id === parseInt(formData.product_id));
                        if (formData.quantity_unit === 'sqm') {
                          const areaPerTile = product && product.length_mm && product.width_mm
                            ? calculateTileArea(product.length_mm, product.width_mm)
                            : 0;
                          return (
                            <IconButton
                              onClick={() => {
                                const currentValue = parseFloat(formData.adjustment_quantity) || 0;
                                const newValue = currentValue - areaPerTile;
                                const roundedValue = newValue >= 0
                                  ? (Math.round(newValue / areaPerTile) * areaPerTile).toFixed(3)
                                  : '0';
                                setFormData({ ...formData, adjustment_quantity: roundedValue });
                              }}
                              disabled={areaPerTile === 0}
                              sx={{ mt: 1 }}
                              title="Decrease by the area of one tile."
                              color="error"
                            >
                              <RemoveIcon />
                            </IconButton>
                          );
                        } else {
                          // For the "pcs" unit, decrease the quantity by 1.
                          return (
                            <IconButton
                              onClick={() => {
                                const currentValue = parseFloat(formData.adjustment_quantity) || 0;
                                const newValue = Math.max(0, Math.round(currentValue) - 1);
                                setFormData({ ...formData, adjustment_quantity: newValue.toString() });
                              }}
                              sx={{ mt: 1 }}
                              title="Decrease by 1 piece."
                              color="error"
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
                        value={formData.adjustment_quantity}
                        onChange={(e) => setFormData({ ...formData, adjustment_quantity: e.target.value })}
                        onBlur={(e) => {
                          // Round automatically to a multiple of one tile area when the field loses focus.
                          if (formData.quantity_unit === 'sqm') {
                            const product = products.find(p => p.id === parseInt(formData.product_id));
                            if (product && product.length_mm && product.width_mm) {
                              const areaPerTile = calculateTileArea(product.length_mm, product.width_mm);
                              const inputValue = parseFloat(e.target.value) || 0;
                              if (areaPerTile > 0 && inputValue > 0) {
                                // Round to the nearest multiple of one tile area.
                                const tiles = Math.round(inputValue / areaPerTile);
                                const roundedValue = (tiles * areaPerTile).toFixed(3);
                                setFormData({ ...formData, adjustment_quantity: roundedValue });
                              }
                            }
                          }
                        }}
                        required
                        inputProps={{
                          min: 0,
                          step: formData.quantity_unit === 'sqm' ? 0.001 : 1
                        }}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              {formData.quantity_unit === 'sqm' ? 'm²' : 'pcs'}
                            </InputAdornment>
                          )
                        }}
                      />
                      {(() => {
                        const product = products.find(p => p.id === parseInt(formData.product_id));
                        if (formData.quantity_unit === 'sqm') {
                          const areaPerTile = product && product.length_mm && product.width_mm
                            ? calculateTileArea(product.length_mm, product.width_mm)
                            : 0;
                          return (
                            <IconButton
                              onClick={() => {
                                const currentValue = parseFloat(formData.adjustment_quantity) || 0;
                                const newValue = currentValue + areaPerTile;
                                const roundedValue = (Math.round(newValue / areaPerTile) * areaPerTile).toFixed(3);
                                setFormData({ ...formData, adjustment_quantity: roundedValue });
                              }}
                              disabled={areaPerTile === 0}
                              sx={{ mt: 1 }}
                              title="Increase by the area of one tile."
                              color="primary"
                            >
                              <AddIcon />
                            </IconButton>
                          );
                        } else {
                          // For the "pcs" unit, increase the quantity by 1.
                          return (
                            <IconButton
                              onClick={() => {
                                const currentValue = parseFloat(formData.adjustment_quantity) || 0;
                                const newValue = Math.round(currentValue) + 1;
                                setFormData({ ...formData, adjustment_quantity: newValue.toString() });
                              }}
                              sx={{ mt: 1 }}
                              title="Increase by 1 piece."
                              color="primary"
                            >
                              <AddIcon />
                            </IconButton>
                          );
                        }
                      })()}
                    </Box>
                    {(() => {
                      const product = products.find(p => p.id === parseInt(formData.product_id));
                      if (product && product.length_mm && product.width_mm) {
                        return (
                          <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                            Area per tile: {calculateTileArea(product.length_mm, product.width_mm).toFixed(2)} m² |
                            Pieces per 1 m²: {calculateTilesPerSqm(product.length_mm, product.width_mm).toFixed(2)}
                          </Typography>
                        );
                      }
                      return null;
                    })()}
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Reserved"
                    type="number"
                    value={formData.reserved_quantity}
                    onChange={(e) => setFormData({ ...formData, reserved_quantity: e.target.value })}
                    inputProps={{ min: 0, step: 0.001 }}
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
                Update
              </Button>
            </DialogActions>
          </Dialog>

          {/* View Inventory Dialog */}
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
              Warehouse Stock Details
            </DialogTitle>
            <DialogContent>
              <Grid container spacing={2} sx={{ mt: 1 }}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">Product</Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {viewingItem?.product?.name || '-'} ({viewingItem?.product?.sku || '-'})
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">Warehouse</Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>{viewingItem?.warehouse?.name || '-'}</Typography>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography variant="subtitle2" color="text.secondary">Quantity (m²)</Typography>
                  <Typography variant="body1" sx={{ mb: 2, fontWeight: 'bold' }}>
                    {viewingItem?.quantity?.toFixed(2) || '0.00'} m²
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography variant="subtitle2" color="text.secondary">Reserved (m²)</Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {viewingItem?.reserved_quantity?.toFixed(2) || '0.00'} m²
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography variant="subtitle2" color="text.secondary">Available (m²)</Typography>
                  <Typography variant="body1" sx={{ mb: 2, fontWeight: 'bold', color: 'success.main' }}>
                    {((viewingItem?.quantity || 0) - (viewingItem?.reserved_quantity || 0)).toFixed(2)} m²
                  </Typography>
                </Grid>
                {(() => {
                  const product = products.find(p => p.id === viewingItem?.product_id);
                  if (product && product.length_mm && product.width_mm) {
                    const areaPerTile = (product.length_mm * product.width_mm) / 1000000; // m²
                    const tilesPerSqm = 1 / areaPerTile;
                    const quantityInPieces = (viewingItem?.quantity || 0) * tilesPerSqm;
                    const reservedInPieces = (viewingItem?.reserved_quantity || 0) * tilesPerSqm;
                    const availableInPieces = quantityInPieces - reservedInPieces;
                    return (
                      <>
                        <Grid item xs={12}>
                          <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 2 }}>
                            Product dimensions: {product.length_mm} × {product.width_mm} mm
                          </Typography>
                        </Grid>
                        <Grid item xs={12} sm={4}>
                          <Typography variant="subtitle2" color="text.secondary">Quantity (pcs)</Typography>
                          <Typography variant="body1" sx={{ mb: 2 }}>
                            {quantityInPieces.toFixed(0)} pcs
                          </Typography>
                        </Grid>
                        <Grid item xs={12} sm={4}>
                          <Typography variant="subtitle2" color="text.secondary">Reserved (pcs)</Typography>
                          <Typography variant="body1" sx={{ mb: 2 }}>
                            {reservedInPieces.toFixed(0)} pcs
                          </Typography>
                        </Grid>
                        <Grid item xs={12} sm={4}>
                          <Typography variant="subtitle2" color="text.secondary">Available (pcs)</Typography>
                          <Typography variant="body1" sx={{ mb: 2, fontWeight: 'bold', color: 'success.main' }}>
                            {availableInPieces.toFixed(0)} pcs
                          </Typography>
                        </Grid>
                      </>
                    );
                  }
                  return null;
                })()}
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">Status</Typography>
                  {(() => {
                    const available = (viewingItem?.quantity || 0) - (viewingItem?.reserved_quantity || 0);
                    const status = available > 0 ? 'In Stock' : available === 0 ? 'Out of Stock' : 'Insufficient Stock';
                    const color = available > 0 ? 'success' : 'default';
                    return (
                      <Chip
                        label={status}
                        color={color}
                        size="small"
                        sx={{ mt: 1 }}
                      />
                    );
                  })()}
                </Grid>
              </Grid>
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
