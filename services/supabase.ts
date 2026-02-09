
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://tkmmkbjnvbstrddkfadm.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRrbW1rYmpudmJzdHJkZGtmYWRtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA1ODk2MTgsImV4cCI6MjA4NjE2NTYxOH0.xprPwv2213ohrG-miexyjtUpt8hV0-n7yIBstg5ODWk';

export const supabase = createClient(supabaseUrl, supabaseKey);

export const syncData = {
  getProducts: async (syncId: string) => {
    const { data, error } = await supabase.from('products').select('*').eq('sync_id', syncId);
    if (error) throw error;
    return data || [];
  },
  upsertProduct: async (product: any, syncId: string) => {
    const { error } = await supabase.from('products').upsert({ ...product, sync_id: syncId });
    if (error) throw error;
  },
  deleteProduct: async (id: string) => {
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) throw error;
  },
  getServices: async (syncId: string) => {
    const { data, error } = await supabase.from('services').select('*').eq('sync_id', syncId);
    if (error) throw error;
    return data || [];
  },
  upsertService: async (service: any, syncId: string) => {
    const { error } = await supabase.from('services').upsert({ ...service, sync_id: syncId });
    if (error) throw error;
  },
  deleteService: async (id: string) => {
    const { error } = await supabase.from('services').delete().eq('id', id);
    if (error) throw error;
  },
  getSales: async (syncId: string) => {
    const { data, error } = await supabase.from('sales').select('*').eq('sync_id', syncId);
    if (error) throw error;
    return data || [];
  },
  insertSale: async (sale: any, syncId: string) => {
    const { error } = await supabase.from('sales').insert({ ...sale, sync_id: syncId });
    if (error) throw error;
  },
  getCashCloses: async (syncId: string) => {
    const { data, error } = await supabase.from('cash_closes').select('*').eq('sync_id', syncId);
    if (error) throw error;
    return data || [];
  },
  upsertCashClose: async (close: any, syncId: string) => {
    const { error } = await supabase.from('cash_closes').upsert({ ...close, sync_id: syncId });
    if (error) throw error;
  }
};
