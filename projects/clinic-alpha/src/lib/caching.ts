/**
 * ============================================================================
 * Advanced Caching & Performance Optimization Service
 * ============================================================================
 * Client-side caching, data synchronization, and performance optimization
 * ============================================================================
 */

import { supabase } from './supabase';

// ============================================================================
// 1. CACHE MANAGEMENT
// ============================================================================

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
}

class CacheManager {
  private cache: Map<string, CacheEntry<any>> = new Map();
  private defaultTTL = 5 * 60 * 1000; // 5 minutes

  set<T>(key: string, data: T, ttlMs?: number) {
    const now = Date.now();
    const ttl = ttlMs || this.defaultTTL;

    this.cache.set(key, {
      data,
      timestamp: now,
      expiresAt: now + ttl,
    });
  }

  get<T>(key: string): T | null {
    const entry = this.cache.get(key);

    if (!entry) {
      return null;
    }

    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }

    return entry.data as T;
  }

  has(key: string): boolean {
    const entry = this.cache.get(key);
    if (!entry) return false;

    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return false;
    }

    return true;
  }

  delete(key: string) {
    this.cache.delete(key);
  }

  deletePattern(pattern: string) {
    const regex = new RegExp(pattern);
    for (const key of this.cache.keys()) {
      if (regex.test(key)) {
        this.cache.delete(key);
      }
    }
  }

  clear() {
    this.cache.clear();
  }

  getStats() {
    return {
      size: this.cache.size,
      entries: Array.from(this.cache.entries()).map(([key, entry]) => ({
        key,
        timestamp: new Date(entry.timestamp).toISOString(),
        expiresAt: new Date(entry.expiresAt).toISOString(),
      })),
    };
  }
}

export const cacheManager = new CacheManager();

// ============================================================================
// 2. OPTIMIZED DATA FETCHING WITH CACHING
// ============================================================================

/**
 * Fetch patient with caching
 */
export async function fetchPatientCached(patientId: string, forceFresh = false) {
  const cacheKey = `patient:${patientId}`;

  if (!forceFresh && cacheManager.has(cacheKey)) {
    console.log('Cache hit:', cacheKey);
    return cacheManager.get(cacheKey);
  }

  try {
    const { data, error } = await supabase
      .from('patients')
      .select('*')
      .eq('id', patientId)
      .single();

    if (error) throw error;

    // Cache for 10 minutes
    cacheManager.set(cacheKey, data, 10 * 60 * 1000);
    return data;
  } catch (error) {
    console.error('Error fetching patient:', error);
    throw error;
  }
}

/**
 * Fetch patient list with pagination and caching
 */
export async function fetchPatientsCached(
  page: number = 1,
  limit: number = 20,
  filters?: { status?: string; sport?: string },
  forceFresh = false
) {
  const filterKey = JSON.stringify(filters || {});
  const cacheKey = `patients:list:${page}:${limit}:${filterKey}`;

  if (!forceFresh && cacheManager.has(cacheKey)) {
    console.log('Cache hit:', cacheKey);
    return cacheManager.get(cacheKey);
  }

  try {
    let query = supabase.from('patients').select('*', { count: 'exact' });

    // Apply filters
    if (filters?.status) {
      query = query.eq('status', filters.status);
    }
    if (filters?.sport) {
      query = query.eq('sport', filters.sport);
    }

    const { data, error, count } = await query
      .order('created_at', { ascending: false })
      .range((page - 1) * limit, page * limit - 1);

    if (error) throw error;

    const result = { data, count: count || 0 };

    // Cache for 15 minutes
    cacheManager.set(cacheKey, result, 15 * 60 * 1000);
    return result;
  } catch (error) {
    console.error('Error fetching patients:', error);
    throw error;
  }
}

/**
 * Fetch patient sessions with caching
 */
export async function fetchPatientSessionsCached(
  patientId: string,
  limit: number = 50,
  forceFresh = false
) {
  const cacheKey = `sessions:patient:${patientId}`;

  if (!forceFresh && cacheManager.has(cacheKey)) {
    console.log('Cache hit:', cacheKey);
    return cacheManager.get(cacheKey);
  }

  try {
    const { data, error } = await supabase
      .from('rehab_sessions')
      .select('*')
      .eq('patient_id', patientId)
      .order('session_date', { ascending: false })
      .limit(limit);

    if (error) throw error;

    // Cache for 10 minutes
    cacheManager.set(cacheKey, data, 10 * 60 * 1000);
    return data;
  } catch (error) {
    console.error('Error fetching sessions:', error);
    throw error;
  }
}

/**
 * Fetch clinical metrics with caching
 */
export async function fetchClinicalMetricsCached(
  patientId: string,
  days: number = 90,
  forceFresh = false
) {
  const cacheKey = `metrics:${patientId}:${days}`;

  if (!forceFresh && cacheManager.has(cacheKey)) {
    console.log('Cache hit:', cacheKey);
    return cacheManager.get(cacheKey);
  }

  try {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const { data, error } = await supabase
      .from('clinical_metrics')
      .select('*')
      .eq('patient_id', patientId)
      .gte('metric_date', startDate.toISOString().split('T')[0])
      .order('metric_date', { ascending: false });

    if (error) throw error;

    // Cache for 30 minutes
    cacheManager.set(cacheKey, data, 30 * 60 * 1000);
    return data;
  } catch (error) {
    console.error('Error fetching clinical metrics:', error);
    throw error;
  }
}

/**
 * Fetch invoices with caching
 */
export async function fetchInvoicesCached(
  patientId?: string,
  status?: string,
  forceFresh = false
) {
  const filterKey = `${patientId || 'all'}:${status || 'all'}`;
  const cacheKey = `invoices:${filterKey}`;

  if (!forceFresh && cacheManager.has(cacheKey)) {
    console.log('Cache hit:', cacheKey);
    return cacheManager.get(cacheKey);
  }

  try {
    let query = supabase.from('invoices').select('*');

    if (patientId) {
      query = query.eq('patient_id', patientId);
    }
    if (status) {
      query = query.eq('paid', status === 'paid');
    }

    const { data, error } = await query.order('invoice_date', { ascending: false });

    if (error) throw error;

    // Cache for 20 minutes
    cacheManager.set(cacheKey, data, 20 * 60 * 1000);
    return data;
  } catch (error) {
    console.error('Error fetching invoices:', error);
    throw error;
  }
}

// ============================================================================
// 3. LOCAL STORAGE CACHING
// ============================================================================

/**
 * Save data to local storage with expiration
 */
export function saveToLocalStorage<T>(
  key: string,
  data: T,
  expirationMinutes: number = 60
) {
  const expirationTime = Date.now() + expirationMinutes * 60 * 1000;
  const item = {
    data,
    expiresAt: expirationTime,
  };
  localStorage.setItem(key, JSON.stringify(item));
}

/**
 * Get data from local storage
 */
export function getFromLocalStorage<T>(key: string): T | null {
  const item = localStorage.getItem(key);
  if (!item) return null;

  try {
    const parsed = JSON.parse(item);
    if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
      localStorage.removeItem(key);
      return null;
    }
    return parsed.data as T;
  } catch (error) {
    console.error('Error parsing local storage item:', error);
    return null;
  }
}

/**
 * Remove from local storage
 */
export function removeFromLocalStorage(key: string) {
  localStorage.removeItem(key);
}

/**
 * Clear all local storage
 */
export function clearLocalStorage() {
  localStorage.clear();
}

// ============================================================================
// 4. REQUEST DEDUPLICATION
// ============================================================================

class RequestDeduplicator {
  private pendingRequests: Map<string, Promise<any>> = new Map();

  async execute<T>(
    key: string,
    request: () => Promise<T>
  ): Promise<T> {
    // If request is already in flight, return the same promise
    if (this.pendingRequests.has(key)) {
      console.log('Deduplicating request:', key);
      return this.pendingRequests.get(key)!;
    }

    // Execute the request and store the promise
    const promise = request()
      .then((result) => {
        return result;
      })
      .finally(() => {
        this.pendingRequests.delete(key);
      });

    this.pendingRequests.set(key, promise);
    return promise;
  }

  clear() {
    this.pendingRequests.clear();
  }
}

export const requestDeduplicator = new RequestDeduplicator();

// ============================================================================
// 5. BATCH OPERATIONS
// ============================================================================

/**
 * Batch fetch multiple patients
 */
export async function batchFetchPatients(patientIds: string[]) {
  try {
    const { data, error } = await supabase
      .from('patients')
      .select('*')
      .in('id', patientIds);

    if (error) throw error;

    // Cache each patient individually
    for (const patient of data || []) {
      cacheManager.set(`patient:${patient.id}`, patient, 10 * 60 * 1000);
    }

    return data;
  } catch (error) {
    console.error('Error batch fetching patients:', error);
    throw error;
  }
}

/**
 * Batch update patients
 */
export async function batchUpdatePatients(
  updates: Array<{ id: string; changes: Record<string, any> }>
) {
  try {
    // Update each patient
    const results = await Promise.all(
      updates.map(({ id, changes }) =>
        supabase.from('patients').update(changes).eq('id', id)
      )
    );

    // Invalidate cache for updated patients
    for (const { id } of updates) {
      cacheManager.delete(`patient:${id}`);
      cacheManager.deletePattern(`patient:${id}:.*`);
    }

    return results;
  } catch (error) {
    console.error('Error batch updating patients:', error);
    throw error;
  }
}

// ============================================================================
// 6. LAZY LOADING & PAGINATION
// ============================================================================

/**
 * Create paginated data loader
 */
export class PaginatedDataLoader<T> {
  private data: T[] = [];
  private page = 1;
  private totalCount = 0;
  private isLoading = false;
  private hasMore = true;

  constructor(
    private pageSize: number,
    private fetchFunction: (page: number, limit: number) => Promise<{ data: T[]; count: number }>
  ) {}

  async loadMore() {
    if (this.isLoading || !this.hasMore) return;

    this.isLoading = true;
    try {
      const { data, count } = await this.fetchFunction(this.page, this.pageSize);
      this.data.push(...data);
      this.totalCount = count;
      this.hasMore = this.data.length < this.totalCount;
      this.page++;
    } finally {
      this.isLoading = false;
    }
  }

  getData(): T[] {
    return this.data;
  }

  isLoadingMore(): boolean {
    return this.isLoading;
  }

  canLoadMore(): boolean {
    return this.hasMore;
  }

  reset() {
    this.data = [];
    this.page = 1;
    this.totalCount = 0;
    this.isLoading = false;
    this.hasMore = true;
  }
}

// ============================================================================
// 7. PERFORMANCE MONITORING
// ============================================================================

export interface PerformanceMetric {
  operation: string;
  duration: number;
  timestamp: string;
  cached: boolean;
}

class PerformanceMonitor {
  private metrics: PerformanceMetric[] = [];
  private maxMetrics = 100;

  recordMetric(
    operation: string,
    duration: number,
    cached: boolean = false
  ) {
    this.metrics.push({
      operation,
      duration,
      timestamp: new Date().toISOString(),
      cached,
    });

    // Keep only recent metrics
    if (this.metrics.length > this.maxMetrics) {
      this.metrics = this.metrics.slice(-this.maxMetrics);
    }
  }

  getMetrics() {
    return this.metrics;
  }

  getAverageDuration(operation: string): number {
    const operationMetrics = this.metrics.filter((m) => m.operation === operation);
    if (operationMetrics.length === 0) return 0;

    const sum = operationMetrics.reduce((acc, m) => acc + m.duration, 0);
    return sum / operationMetrics.length;
  }

  getSlowestOperation(): PerformanceMetric | null {
    if (this.metrics.length === 0) return null;
    return this.metrics.reduce((max, m) => (m.duration > max.duration ? m : max));
  }

  getReport() {
    return {
      totalMetrics: this.metrics.length,
      avgDuration: this.metrics.reduce((acc, m) => acc + m.duration, 0) / this.metrics.length,
      cachedRequests: this.metrics.filter((m) => m.cached).length,
      slowestOperation: this.getSlowestOperation(),
    };
  }

  clear() {
    this.metrics = [];
  }
}

export const performanceMonitor = new PerformanceMonitor();

// ============================================================================
// 8. OPTIMIZED QUERIES
// ============================================================================

/**
 * Get dashboard data efficiently (combines multiple queries)
 */
export async function fetchDashboardDataOptimized() {
  const cacheKey = 'dashboard:all';

  if (cacheManager.has(cacheKey)) {
    console.log('Cache hit: dashboard:all');
    return cacheManager.get(cacheKey);
  }

  try {
    const start = performance.now();

    // Fetch all data in parallel
    const [patients, sessionsCount, invoiceStats] = await Promise.all([
      supabase.from('patients').select('*').eq('status', 'active').limit(100),
      supabase.rpc('get_session_count'),
      supabase.rpc('get_invoice_stats'),
    ]);

    const duration = performance.now() - start;
    performanceMonitor.recordMetric('fetchDashboardDataOptimized', duration);

    const result = {
      patients: patients.data,
      sessionsCount: sessionsCount.data,
      invoiceStats: invoiceStats.data,
    };

    // Cache for 30 minutes
    cacheManager.set(cacheKey, result, 30 * 60 * 1000);
    return result;
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    throw error;
  }
}

/**
 * Prefetch commonly used data
 */
export async function prefetchCommonData() {
  try {
    // Prefetch active patients
    const { data: patients } = await supabase
      .from('patients')
      .select('*')
      .eq('status', 'active')
      .limit(50);

    // Cache each patient
    for (const patient of patients || []) {
      cacheManager.set(`patient:${patient.id}`, patient, 15 * 60 * 1000);
    }

    console.log(`Prefetched ${patients?.length || 0} patients`);
  } catch (error) {
    console.error('Error prefetching common data:', error);
  }
}
