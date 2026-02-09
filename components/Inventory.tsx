
import React, { useState } from 'react';
import { Plus, Edit, Trash2, Package, Search, X, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Product } from '../types';
import { syncData } from '../services/supabase';

interface InventoryProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  syncId: string;
}

const Inventory: React.FC<InventoryProps> = ({ products, setProducts, syncId }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [search, setSearch] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  
  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    description: '',
    purchasePrice: 0,
    salePrice: 0,
    customPrice: 0,
    stock: 0,
    category: '',
    isPersonalizable: false
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSyncing(true);
    try {
      const productToSave = editingProduct 
        ? ({ ...editingProduct, ...formData } as Product)
        : ({ ...formData, id: crypto.randomUUID() } as Product);

      await syncData.upsertProduct(productToSave, syncId);
      
      // La actualización local se hará automáticamente vía Realtime en App.tsx, 
      // pero actualizamos aquí también para respuesta inmediata
      if (editingProduct) {
        setProducts(prev => prev.map(p => p.id === productToSave.id ? productToSave : p));
      } else {
        setProducts(prev => [...prev, productToSave]);
      }
      
      setIsModalOpen(false);
      setEditingProduct(null);
      setFormData({ name: '', description: '', purchasePrice: 0, salePrice: 0, customPrice: 0, stock: 0, category: '', isPersonalizable: false });
    } catch (error) {
      alert("Error al guardar en la nube");
    } finally {
      setIsSyncing(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('¿Eliminar producto de la nube?')) {
      try {
        await syncData.deleteProduct(id);
        setProducts(prev => prev.filter(p => p.id !== id));
      } catch (error) {
        alert("Error al eliminar");
      }
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold text-slate-800">Inventario Cloud</h3>
          <p className="text-slate-500 text-sm">Los cambios se reflejan en todos tus dispositivos</p>
        </div>
        <div className="flex w-full md:w-auto gap-3">
          <div className="relative flex-1 md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Buscar..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 font-bold text-sm shadow-lg shadow-indigo-100"
          >
            <Plus size={20} /> Nuevo
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400">Producto</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 text-center">Stock</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 text-right">Precio</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.map((product) => (
                <tr key={product.id} className="hover:bg-slate-50/80 group">
                  <td className="px-6 py-4">
                    <span className="font-bold text-slate-800 text-sm">{product.name}</span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`text-sm font-black ${product.stock < 5 ? 'text-orange-600' : 'text-slate-700'}`}>
                      {product.stock}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right font-black text-slate-900">
                    ${product.salePrice.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => { setEditingProduct(product); setFormData(product); setIsModalOpen(true); }} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-xl">
                        <Edit size={18} />
                      </button>
                      <button onClick={() => handleDelete(product.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-xl">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xl font-bold">{editingProduct ? 'Editar' : 'Nuevo'} Producto Cloud</h3>
              <button onClick={() => setIsModalOpen(false)}><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400">Nombre</label>
                  <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-2 bg-slate-50 border rounded-xl" />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400">Stock</label>
                  <input required type="number" value={formData.stock} onChange={e => setFormData({...formData, stock: Number(e.target.value)})} className="w-full px-4 py-2 bg-slate-50 border rounded-xl" />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400">Precio Venta</label>
                  <input required type="number" value={formData.salePrice} onChange={e => setFormData({...formData, salePrice: Number(e.target.value)})} className="w-full px-4 py-2 bg-slate-50 border rounded-xl" />
                </div>
              </div>
              <button disabled={isSyncing} type="submit" className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest disabled:opacity-50">
                {isSyncing ? 'Sincronizando...' : 'Guardar en la Nube'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;
