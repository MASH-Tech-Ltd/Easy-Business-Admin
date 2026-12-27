import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Settings, Save, Globe, Mail, Shield, Server, RefreshCw, Activity, Lock, AlertTriangle, Wallet, Plus, Trash, Check, X, ArrowUp, ArrowDown, ChevronUp, ChevronDown, ExternalLink, Eye, Palette, Sparkles, Link as LinkIcon, Zap, Store, Truck, Share2, Info, Users, HelpCircle, BookOpen, Video, Play, HardDrive, Bell, Copy, Power } from 'lucide-react';
import ResourceSettingsTab from '../components/ResourceSettingsTab';
import FcmSettingsTab from '../components/FcmSettingsTab';
import { toast } from 'react-toastify';
import api from '../utils/api';
import { MFSLogo } from '../components/MFSLogo';
import ConfirmModal from '../components/ConfirmModal';
import { useSocket } from '../context/SocketContext';

const DEFAULT_DEMO_VIDEOS = [
  { pageId: 'dashboard', pageName: 'Dashboard', path: '/dashboard', section: 'Main', youtubeUrl: '', isActive: true, title: 'Dashboard Overview & Metrics', description: 'Learn how to monitor store performance, key metrics and sales overview.' },
  { pageId: 'orders', pageName: 'Orders Management', path: '/dashboard/orders', section: 'Main', youtubeUrl: '', isActive: true, title: 'Managing Orders & Statuses', description: 'Process orders, update fulfillment statuses, and manage invoices.' },
  { pageId: 'manualOrders', pageName: 'Manual Order', path: '/dashboard/manual-orders', section: 'Main', youtubeUrl: '', isActive: true, title: 'Creating Manual Orders', description: 'Step-by-step tutorial to create manual orders on behalf of phone or social customers.' },
  { pageId: 'products', pageName: 'Products Management', path: '/dashboard/products', section: 'Main', youtubeUrl: '', isActive: true, title: 'Adding & Managing Products', description: 'Create products, configure variants, inventory, and image galleries.' },
  { pageId: 'categories', pageName: 'Categories', path: '/dashboard/categories', section: 'Main', youtubeUrl: '', isActive: true, title: 'Product Categories', description: 'Organize catalog into main and sub-categories for easy browsing.' },
  { pageId: 'customers', pageName: 'Customers', path: '/dashboard/customers', section: 'Main', youtubeUrl: '', isActive: true, title: 'Customer Directory & Retention', description: 'View customer purchase histories, orders count, and loyalty metrics.' },
  { pageId: 'courier', pageName: 'Courier Automation', path: '/dashboard/courier-automation', section: 'Main', youtubeUrl: '', isActive: true, title: 'Courier Integration & Automation', description: 'Integrate Steadfast, Pathao & RedX for one-click consignment dispatch.' },
  { pageId: 'fraudCheck', pageName: 'Fraud Check', path: '/dashboard/fraud-check', section: 'Main', youtubeUrl: '', isActive: true, title: 'Fraud Detection & Risk Analysis', description: 'Detect high-risk orders, fake buyers and delivery failure patterns.' },
  { pageId: 'checkoutLeads', pageName: 'Checkout Leads', path: '/dashboard/checkout-leads', section: 'Main', youtubeUrl: '', isActive: true, title: 'Abandoned Checkout Recovery', description: 'View dropped checkouts and follow up with interested buyers to boost conversions.' },
  { pageId: 'blockedPhones', pageName: 'Blocked Phones', path: '/dashboard/blocked-phones', section: 'Main', youtubeUrl: '', isActive: true, title: 'Blacklisting Suspicious Phone Numbers', description: 'Blacklist fraudulent numbers to prevent fake and spam orders.' },
  { pageId: 'notifications', pageName: 'Notifications', path: '/dashboard/notifications', section: 'Main', youtubeUrl: '', isActive: true, title: 'Store Activity & Notifications', description: 'Manage real-time alerts for orders, stock levels, and store activities.' },

  { pageId: 'impressions', pageName: 'Impressions & Clicks', path: '/dashboard/impressions', section: 'Shop & Growth', youtubeUrl: '', isActive: true, title: 'Store Traffic & Product Impressions', description: 'Analyze impressions, clicks and click-through rates across products.' },
  { pageId: 'analytics', pageName: 'Analytics', path: '/dashboard/analytics', section: 'Shop & Growth', youtubeUrl: '', isActive: true, title: 'Sales & Growth Analytics', description: 'Deep dive into revenue trends, top-selling products, and conversion stats.' },
  { pageId: 'pixels', pageName: 'Tracking & Pixels', path: '/dashboard/pixels', section: 'Shop & Growth', youtubeUrl: '', isActive: true, title: 'Facebook Pixel & Server CAPI', description: 'Configure Meta Pixel, Conversion API (CAPI), and Google Tag Manager.' },
  { pageId: 'themes', pageName: 'Themes', path: '/dashboard/themes', section: 'Shop & Growth', youtubeUrl: '', isActive: true, title: 'Storefront Themes & Branding', description: 'Browse, preview, and apply storefront themes to match your brand style.' },
  { pageId: 'referAndEarn', pageName: 'Refer & Earn (৳)', path: '/dashboard/refer-and-earn', section: 'Shop & Growth', youtubeUrl: '', isActive: true, title: 'Merchant Referral Program', description: 'Earn points and subscription discounts by inviting fellow store owners.' },

  { pageId: 'profile', pageName: 'Profile', path: '/dashboard/profile', section: 'Settings', youtubeUrl: '', isActive: true, title: 'Store Profile & Branding', description: 'Update store logo, business contacts, and social media handles.' },
  { pageId: 'security', pageName: 'Security & 2FA', path: '/dashboard/security', section: 'Settings', youtubeUrl: '', isActive: true, title: 'Security & Authentication', description: 'Manage passwords, two-factor authentication, and active login sessions.' },
  { pageId: 'domain', pageName: 'Domain', path: '/dashboard/domain', section: 'Settings', youtubeUrl: '', isActive: true, title: 'Custom Domain Setup', description: 'Connect and verify custom domains with CNAME & DNS record guidance.' },
  { pageId: 'apiKeys', pageName: 'API Keys', path: '/dashboard/api-keys', section: 'Settings', youtubeUrl: '', isActive: true, title: 'API Keys & Developer Integrations', description: 'Generate secure API credentials for third-party developer integrations.' },
  { pageId: 'paymentMethods', pageName: 'Payment Methods', path: '/dashboard/payment-methods', section: 'Settings', youtubeUrl: '', isActive: true, title: 'Payment Gateway Configuration', description: 'Set up Cash on Delivery, bKash, Nagad, Rocket, and manual payment accounts.' },
  { pageId: 'support', pageName: 'Support', path: '/dashboard/support', section: 'Settings', youtubeUrl: '', isActive: true, title: 'Support Tickets Helpdesk', description: 'Open support tickets and get help from our 24/7 technical team.' },
  { pageId: 'subscription', pageName: 'Subscription', path: '/dashboard/subscription', section: 'Settings', youtubeUrl: '', isActive: true, title: 'Plans & Subscription Billing', description: 'Review plan quotas, upgrade plans, buy add-ons, and view payment invoices.' },
];

const extractYouTubeId = (url) => {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (trimmed.includes('youtube.com/embed/')) {
    return trimmed.split('youtube.com/embed/')[1]?.split('?')[0]?.split('&')[0] || null;
  }
  const shortMatch = trimmed.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
  if (shortMatch && shortMatch[1]) return shortMatch[1];
  const watchMatch = trimmed.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
  if (watchMatch && watchMatch[1]) return watchMatch[1];
  const shortsMatch = trimmed.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/);
  if (shortsMatch && shortsMatch[1]) return shortsMatch[1];
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  return null;
};

const VALID_GLOBAL_TABS = new Set([
  'general',
  'system',
  'security',
  'tracking',
  'payments',
  'themes',
  'couriers',
  'social',
  'affiliate',
  'videos',
  'resource',
  'fcm',
]);

export default function GlobalSettings() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get('tab');
  const activeTab = VALID_GLOBAL_TABS.has(rawTab) ? rawTab : 'general';
  const setActiveTab = (tab) => setSearchParams({ tab }, { replace: true });
  const [affLang, setAffLang] = useState('en');
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingTracking, setIsLoadingTracking] = useState(false);
  const [isTestingCapi, setIsTestingCapi] = useState(false);
  const [recentTrackingEvents, setRecentTrackingEvents] = useState([]);
  const [trackingDocModal, setTrackingDocModal] = useState(null);
  const [isLoadingPayments, setIsLoadingPayments] = useState(false);
  const [isLoadingGlobal, setIsLoadingGlobal] = useState(false);
  const [seedingThemeId, setSeedingThemeId] = useState(null);
  const [isSeedingAll, setIsSeedingAll] = useState(false);
  const [deletingThemeId, setDeletingThemeId] = useState(null);
  const [isDeletingAll, setIsDeletingAll] = useState(false);
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: '',
    message: null,
    details: null,
    confirmText: 'Confirm',
    cancelText: 'Cancel',
    variant: 'danger',
    isLoading: false,
    onConfirm: () => {},
  });

  const [formData, setFormData] = useState({
    platformName: 'MASH ECO',
    supportEmail: 'support@masheco.com',
    currency: 'BDT',
    timezone: 'UTC+06:00',
    maintenanceMode: false,
    maxTenants: 100,
    allowRegistration: true,
    autoDeliverEnabled: true,
    autoDeliverAfterDays: 10,
    couriers: [
      { id: 'pathao', isActive: true, badge: 'none', message: '' },
      { id: 'steadfast', isActive: true, badge: 'none', message: '' },
      { id: 'redx', isActive: true, badge: 'none', message: '' }
    ],
    sidebarMenu: [
      { id: 'manualOrders', isActive: true, badge: 'new', message: '' },
      { id: 'courier', isActive: true, badge: 'beta', message: '' },
      { id: 'fraudCheck', isActive: true, badge: 'beta', message: '' },
      { id: 'checkoutLeads', isActive: true, badge: 'beta', message: '' },
      { id: 'apiKeys', isActive: true, badge: 'beta', message: '' },
    ],
    socialLinks: {
      facebook: { url: '', isActive: true },
      instagram: { url: '', isActive: true },
      twitter: { url: '', isActive: true },
      linkedin: { url: '', isActive: true },
      youtube: { url: '', isActive: true },
    },
    affiliateSettings: {
      programEnabled: true,
      allowAffiliateRegistration: true,
      maxAffiliates: 500,
      approvalMode: 'auto',
      referralCodePrefix: 'MASH',
      extraTrialDaysForReferredMerchant: 10,
      termsAndConditions: 'Affiliate partners earn 30% recurring commission for 6 months on actual subscription payments made by referred merchants. Minimum withdrawal is ৳100.',
      defaultCommissionRate: 30,
      commissionDurationMonths: 6,
      commissionType: 'recurring',
      commissionBasis: 'actual_paid',
      commissionApprovalMode: 'auto',
      holdDays: 0,
      autoReverseOnRefund: true,
      withdrawalsEnabled: true,
      minimumWithdrawalAmount: 100,
      maximumWithdrawalAmount: 50000,
      supportedMethods: ['bKash', 'Nagad', 'Rocket', 'Bank'],
      withdrawalApprovalRequired: true,
      notifications: {
        onRegistration: true,
        onCommissionGenerated: true,
        onCommissionApproved: true,
        onWithdrawalRequested: true,
        onWithdrawalCompleted: true,
        onWithdrawalRejected: true,
      },
    },
    demoVideosMasterEnabled: true,
    demoVideos: DEFAULT_DEMO_VIDEOS,
  });

  const [videoSearchQuery, setVideoSearchQuery] = useState('');
  const [videoSectionFilter, setVideoSectionFilter] = useState('all');
  const [previewingVideo, setPreviewingVideo] = useState(null);
  const [newCustomVideoModal, setNewCustomVideoModal] = useState(false);
  const [customVideoForm, setCustomVideoForm] = useState({
    pageName: '',
    path: '',
    section: 'Main',
    youtubeUrl: '',
    title: '',
    description: '',
    isActive: true,
  });

  const [themePreviews, setThemePreviews] = useState({
    'design-01': '',
    'design-02': '',
    'design-03': '',
    'design-04': '',
    'design-05': '',
    'design-06': '',
  });

  const [demoStoresStatus, setDemoStoresStatus] = useState({});
  const [showcaseStores, setShowcaseStores] = useState([]);
  const [demoPassword, setDemoPassword] = useState('Demo@1234!5235623');
  const [seedingShowcaseKey, setSeedingShowcaseKey] = useState(null);
  const [isSeedingAllShowcase, setIsSeedingAllShowcase] = useState(false);
  const [seedProgress, setSeedProgress] = useState(null);
  const seedToastRef = useRef(null);
  const { socket } = useSocket();
  const [deletingShowcaseKey, setDeletingShowcaseKey] = useState(null);
  const [isDeletingAllShowcase, setIsDeletingAllShowcase] = useState(false);
  const [updatingShowcaseKey, setUpdatingShowcaseKey] = useState(null);

  const [platformTracking, setPlatformTracking] = useState({
    googleAnalytics: { enabled: false, measurementId: '' },
    metaPixel: {
      enabled: false,
      pixelId: '',
      capiEnabled: false,
      capiAccessToken: '',
      hasCapiToken: false,
      capiTokenMasked: '',
      clearCapiToken: false,
      graphApiVersion: 'v21.0',
      testEventCode: '',
      events: {
        PageView: true,
        ViewContent: true,
        CompleteRegistration: true,
        StartTrial: true,
        InitiateCheckout: true,
        Purchase: true,
        Contact: true,
      },
      diagnostics: {
        lastTestAt: null,
        lastTestStatus: 'idle',
        lastTestMessage: '',
        lastEventAt: null,
        lastEventName: '',
        lastEventStatus: 'idle',
        lastErrorMessage: '',
        lastErrorAt: null,
      },
    },
    googleTagManager: { enabled: false, containerId: '' },
  });

  const [platformAccounts, setPlatformAccounts] = useState([]);
  const [showAddAccountModal, setShowAddAccountModal] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);
  const [accountForm, setAccountForm] = useState({
    provider: 'bKash',
    type: 'Merchant',
    accountNumber: '',
    accountName: 'MASH ECO Platform',
    bankName: '',
    branchName: '',
    instructions: 'Send money/payment to this number and provide TrxID.',
    isActive: true,
  });

  const fetchGlobalSettings = async () => {
    try {
      setIsLoadingGlobal(true);
      const [settingsRes, statusRes] = await Promise.allSettled([
        api.get('/system/global-settings'),
        api.get('/seed/demo-stores-status'),
      ]);

      if (settingsRes.status === 'fulfilled' && settingsRes.value?.data?.data) {
        const data = settingsRes.value.data.data;
        setFormData({
          platformName: data.platformName || 'MASH ECO',
          supportEmail: data.supportEmail || 'support@masheco.com',
          currency: data.currency || 'BDT',
          timezone: data.timezone || 'UTC+06:00',
          maintenanceMode: Boolean(data.maintenanceMode),
          maxTenants: data.maxTenants ?? 100,
          allowRegistration: data.allowRegistration !== false,
          autoDeliverEnabled: data.autoDeliverEnabled !== false,
          autoDeliverAfterDays: data.autoDeliverAfterDays ?? 10,
          couriers: data.couriers || [
            { id: 'pathao', isActive: true, badge: 'none', message: '' },
            { id: 'steadfast', isActive: true, badge: 'none', message: '' },
            { id: 'redx', isActive: true, badge: 'none', message: '' }
          ],
          sidebarMenu: (() => {
            const defaultMenu = [
              { id: 'manualOrders', isActive: true, badge: 'new', message: '' },
              { id: 'courier', isActive: true, badge: 'beta', message: '' },
              { id: 'fraudCheck', isActive: true, badge: 'beta', message: '' },
              { id: 'checkoutLeads', isActive: true, badge: 'beta', message: '' },
              { id: 'apiKeys', isActive: true, badge: 'beta', message: '' },
            ];
            if (!Array.isArray(data.sidebarMenu) || data.sidebarMenu.length === 0) {
              return defaultMenu;
            }
            const merged = [...data.sidebarMenu];
            defaultMenu.forEach((defItem) => {
              if (!merged.some((item) => item.id === defItem.id)) {
                if (defItem.id === 'manualOrders') {
                  merged.unshift(defItem);
                } else {
                  merged.push(defItem);
                }
              }
            });
            return merged;
          })(),
          socialLinks: data.socialLinks || {
            facebook: { url: '', isActive: true },
            instagram: { url: '', isActive: true },
            twitter: { url: '', isActive: true },
            linkedin: { url: '', isActive: true },
            youtube: { url: '', isActive: true },
          },
          affiliateSettings: {
            programEnabled: data.affiliateSettings?.programEnabled !== false,
            allowAffiliateRegistration: data.affiliateSettings?.allowAffiliateRegistration !== false,
            maxAffiliates: data.affiliateSettings?.maxAffiliates ?? 500,
            approvalMode: data.affiliateSettings?.approvalMode || 'auto',
            referralCodePrefix: data.affiliateSettings?.referralCodePrefix || 'MASH',
            extraTrialDaysForReferredMerchant: data.affiliateSettings?.extraTrialDaysForReferredMerchant ?? 10,
            termsAndConditions: data.affiliateSettings?.termsAndConditions || 'Affiliate partners earn 30% recurring commission for 6 months on actual subscription payments made by referred merchants. Minimum withdrawal is ৳100.',
            defaultCommissionRate: data.affiliateSettings?.defaultCommissionRate ?? 30,
            commissionDurationMonths: data.affiliateSettings?.commissionDurationMonths ?? 6,
            commissionType: data.affiliateSettings?.commissionType || 'recurring',
            commissionBasis: 'actual_paid',
            commissionApprovalMode: data.affiliateSettings?.commissionApprovalMode || 'auto',
            holdDays: data.affiliateSettings?.holdDays ?? 0,
            autoReverseOnRefund: data.affiliateSettings?.autoReverseOnRefund !== false,
            withdrawalsEnabled: data.affiliateSettings?.withdrawalsEnabled !== false,
            minimumWithdrawalAmount: data.affiliateSettings?.minimumWithdrawalAmount ?? 100,
            maximumWithdrawalAmount: data.affiliateSettings?.maximumWithdrawalAmount ?? 50000,
            supportedMethods: data.affiliateSettings?.supportedMethods || ['bKash', 'Nagad', 'Rocket', 'Bank'],
            withdrawalApprovalRequired: data.affiliateSettings?.withdrawalApprovalRequired !== false,
            notifications: {
              onRegistration: data.affiliateSettings?.notifications?.onRegistration !== false,
              onCommissionGenerated: data.affiliateSettings?.notifications?.onCommissionGenerated !== false,
              onCommissionApproved: data.affiliateSettings?.notifications?.onCommissionApproved !== false,
              onWithdrawalRequested: data.affiliateSettings?.notifications?.onWithdrawalRequested !== false,
              onWithdrawalCompleted: data.affiliateSettings?.notifications?.onWithdrawalCompleted !== false,
              onWithdrawalRejected: data.affiliateSettings?.notifications?.onWithdrawalRejected !== false,
            },
          },
          demoVideosMasterEnabled: data.demoVideosMasterEnabled !== false,
          demoVideos: (() => {
            if (!Array.isArray(data.demoVideos) || data.demoVideos.length === 0) {
              return DEFAULT_DEMO_VIDEOS;
            }
            const merged = [...data.demoVideos];
            DEFAULT_DEMO_VIDEOS.forEach((defItem) => {
              const existingIdx = merged.findIndex(i => i.pageId === defItem.pageId || i.path === defItem.path);
              if (existingIdx === -1) {
                merged.push(defItem);
              } else {
                merged[existingIdx] = {
                  ...defItem,
                  ...merged[existingIdx],
                  pageName: merged[existingIdx].pageName || defItem.pageName,
                  section: merged[existingIdx].section || defItem.section,
                  path: merged[existingIdx].path || defItem.path,
                };
              }
            });
            return merged;
          })(),
        });
        if (data.themePreviews) {
          setThemePreviews({
            'design-01': data.themePreviews['design-01'] || '',
            'design-02': data.themePreviews['design-02'] || '',
            'design-03': data.themePreviews['design-03'] || '',
            'design-04': data.themePreviews['design-04'] || '',
            'design-05': data.themePreviews['design-05'] || '',
            'design-06': data.themePreviews['design-06'] || '',
          });
        }
      }

      if (statusRes.status === 'fulfilled' && statusRes.value?.data?.data?.stores) {
        const statusMap = {};
        statusRes.value.data.data.stores.forEach(s => {
          statusMap[s.themeId] = s;
        });
        setDemoStoresStatus(statusMap);
        if (Array.isArray(statusRes.value.data.data.showcaseStores)) {
          setShowcaseStores(statusRes.value.data.data.showcaseStores);
        }
        if (statusRes.value.data.data.demoPassword) {
          setDemoPassword(statusRes.value.data.data.demoPassword);
        }
        if (statusRes.value.data.data.themePreviews) {
          setThemePreviews(prev => ({
            ...prev,
            ...statusRes.value.data.data.themePreviews,
          }));
        }
      }
    } catch (err) {
      console.error('Failed to load global settings', err);
    } finally {
      setIsLoadingGlobal(false);
    }
  };

  const fetchPlatformTracking = async () => {
    try {
      setIsLoadingTracking(true);
      const res = await api.get('/tracking/platform');
      if (res.data?.data) {
        const d = res.data.data;
        const meta = d.metaPixel || {};
        setPlatformTracking({
          googleAnalytics: {
            enabled: Boolean(d.googleAnalytics?.enabled),
            measurementId: d.googleAnalytics?.measurementId || '',
          },
          metaPixel: {
            enabled: Boolean(meta.enabled),
            pixelId: meta.pixelId || '',
            capiEnabled: Boolean(meta.capiEnabled),
            capiAccessToken: '',
            hasCapiToken: Boolean(meta.hasCapiToken),
            capiTokenMasked: meta.capiTokenMasked || '',
            clearCapiToken: false,
            graphApiVersion: meta.graphApiVersion || 'v21.0',
            testEventCode: meta.testEventCode || '',
            events: {
              PageView: meta.events?.PageView ?? true,
              ViewContent: meta.events?.ViewContent ?? true,
              CompleteRegistration: meta.events?.CompleteRegistration ?? true,
              StartTrial: meta.events?.StartTrial ?? true,
              InitiateCheckout: meta.events?.InitiateCheckout ?? true,
              Purchase: meta.events?.Purchase ?? true,
              Contact: meta.events?.Contact ?? true,
            },
            diagnostics: meta.diagnostics || {
              lastTestAt: null,
              lastTestStatus: 'idle',
              lastTestMessage: '',
              lastEventAt: null,
              lastEventName: '',
              lastEventStatus: 'idle',
              lastErrorMessage: '',
              lastErrorAt: null,
            },
          },
          googleTagManager: {
            enabled: Boolean(d.googleTagManager?.enabled),
            containerId: d.googleTagManager?.containerId || '',
          },
        });
        setRecentTrackingEvents(Array.isArray(d.recentEvents) ? d.recentEvents : []);
      }
    } catch (err) {
      console.error('Failed to load platform tracking config', err);
    } finally {
      setIsLoadingTracking(false);
    }
  };

  const handleTestPlatformCapi = async () => {
    setIsTestingCapi(true);
    const toastId = toast.loading('Testing Meta Conversions API connection...');
    try {
      const res = await api.post('/tracking/platform/test-capi', {
        pixelId: platformTracking.metaPixel.pixelId,
        graphApiVersion: platformTracking.metaPixel.graphApiVersion,
        testEventCode: platformTracking.metaPixel.testEventCode,
      });
      toast.update(toastId, {
        render: res.data?.message || 'Meta CAPI test event accepted!',
        type: 'success',
        isLoading: false,
        autoClose: 4000,
      });
      await fetchPlatformTracking();
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || 'Meta CAPI test failed';
      toast.update(toastId, {
        render: errMsg,
        type: 'error',
        isLoading: false,
        autoClose: 5000,
      });
      await fetchPlatformTracking();
    } finally {
      setIsTestingCapi(false);
    }
  };

  const fetchPlatformPayments = async () => {
    try {
      setIsLoadingPayments(true);
      const res = await api.get('/billing/platform-payment-settings');
      if (res.data?.data?.accounts) {
        setPlatformAccounts(res.data.data.accounts);
      }
    } catch (err) {
      console.error('Failed to load platform payment accounts', err);
    } finally {
      setIsLoadingPayments(false);
    }
  };

  useEffect(() => {
    fetchGlobalSettings();
  }, []);

  useEffect(() => {
    if (activeTab === 'tracking') {
      fetchPlatformTracking();
    } else if (activeTab === 'payments') {
      fetchPlatformPayments();
    } else if (activeTab === 'general' || activeTab === 'system' || activeTab === 'security' || activeTab === 'themes' || activeTab === 'couriers' || activeTab === 'social' || activeTab === 'affiliate' || activeTab === 'videos') {
      fetchGlobalSettings();
    }
  }, [activeTab]);

  const handleSave = async () => {
    if (activeTab === 'resource') {
      toast.info('Use the "Save Resource Settings" button inside Resource & Bandwidth Management.');
      return;
    }
    if (activeTab === 'fcm') {
      toast.info('Use the "Save FCM Settings" button inside Push Notifications (FCM).');
      return;
    }
    setIsSaving(true);
    const toastId = toast.loading('Saving settings...');
    try {
      if (activeTab === 'tracking') {
        const res = await api.put('/tracking/platform', platformTracking);
        toast.update(toastId, {
          render: res.data?.message || 'Platform tracking configuration updated successfully!',
          type: 'success',
          isLoading: false,
          autoClose: 3000,
        });
        await fetchPlatformTracking();
      } else if (activeTab === 'payments') {
        const res = await api.put('/billing/platform-payment-settings', { accounts: platformAccounts });
        toast.update(toastId, {
          render: res.data?.message || 'Platform payment accounts updated successfully!',
          type: 'success',
          isLoading: false,
          autoClose: 3000,
        });
      } else {
        const res = await api.put('/system/global-settings', {
          ...formData,
          themePreviews,
        });
        toast.update(toastId, {
          render: res.data?.message || 'Global settings & theme preview links updated successfully!',
          type: 'success',
          isLoading: false,
          autoClose: 3000,
        });
      }
    } catch (err) {
      console.error('Failed to save settings', err);
      const errMsg = err.response?.data?.message || err.message || 'Failed to save settings';
      toast.update(toastId, {
        render: errMsg,
        type: 'error',
        isLoading: false,
        autoClose: 4000,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSeedDemoStore = async (themeId, subdomain) => {
    const toastId = toast.loading(`Generating ${themeId} demo store (15 categories, 450 products, banner & policies)...`);
    try {
      setSeedingThemeId(themeId);
      const res = await api.post('/seed/generate-demo-store', { themeId, subdomain });
      if (res.status >= 200 && res.status < 300) {
        const data = res.data?.data;
        const newUrl = data?.previewUrl || `http://${subdomain}.localhost:3000`;
        setThemePreviews(prev => ({
          ...prev,
          [themeId]: newUrl,
        }));
        setDemoStoresStatus(prev => ({
          ...prev,
          [themeId]: {
            themeId,
            subdomain,
            name: data?.storeName,
            isSeeded: true,
            categoriesCount: data?.categoriesCount || 15,
            productsCount: data?.productsCount || 450,
            previewUrl: newUrl,
          },
        }));
        toast.update(toastId, {
          render: res.data?.message || `Demo store "${data?.storeName || themeId}" (${subdomain}) seeded with ${data?.categoriesCount || 15} categories and ${data?.productsCount || 450} products!`,
          type: 'success',
          isLoading: false,
          autoClose: 4000,
        });
        fetchGlobalSettings();
      }
    } catch (err) {
      console.error('Failed to seed demo store', err);
      const errMsg = err.response?.data?.message || err.message || 'Failed to generate demo store';
      toast.update(toastId, {
        render: errMsg,
        type: 'error',
        isLoading: false,
        autoClose: 5000,
      });
    } finally {
      setSeedingThemeId(null);
    }
  };

  const handleSeedAllDemoStores = async () => {
    const toastId = toast.loading('Generating all 5 demo stores (store1-store5, 75 categories, 2,250 products)... This takes a few moments.');
    try {
      setIsSeedingAll(true);
      const res = await api.post('/seed/generate-all-demo-stores');
      if (res.status >= 200 && res.status < 300) {
        const data = res.data?.data;
        if (data?.themePreviews) {
          setThemePreviews(data.themePreviews);
        }
        toast.update(toastId, {
          render: res.data?.message || 'All 5 demo stores generated with complete banners, footers, 15 categories, and 30 products each!',
          type: 'success',
          isLoading: false,
          autoClose: 5000,
        });
        fetchGlobalSettings();
      }
    } catch (err) {
      console.error('Failed to seed all demo stores', err);
      const errMsg = err.response?.data?.message || err.message || 'Failed to generate all demo stores';
      toast.update(toastId, {
        render: errMsg,
        type: 'error',
        isLoading: false,
        autoClose: 5000,
      });
    } finally {
      setIsSeedingAll(false);
    }
  };

  const promptDeleteDemoStore = (themeId, subdomain) => {
    setConfirmModal({
      isOpen: true,
      title: `Delete Demo Store (${subdomain})?`,
      message: (
        <span>
          Are you sure you want to completely delete the demo store for <strong className="text-slate-900 font-semibold">{themeId}</strong> (<code className="font-mono font-bold text-slate-600 bg-slate-50 border border-slate-100 px-1.5 py-0.5 rounded">{subdomain}</code>)?
        </span>
      ),
      details: 'All associated demo products, 15 categories, demo storefront banners, and preview links will be permanently deleted.',
      confirmText: 'Yes, Delete Store',
      cancelText: 'Cancel',
      variant: 'danger',
      isLoading: false,
      onConfirm: () => executeDeleteDemoStore(themeId, subdomain),
    });
  };

  const executeDeleteDemoStore = async (themeId, subdomain) => {
    setConfirmModal(prev => ({ ...prev, isLoading: true }));
    const toastId = toast.loading(`Deleting demo store ${subdomain}...`);
    try {
      setDeletingThemeId(themeId);
      const res = await api.delete('/seed/delete-demo-store', { data: { themeId, subdomain } });
      if (res.status >= 200 && res.status < 300) {
        setThemePreviews(prev => ({
          ...prev,
          [themeId]: '',
        }));
        setDemoStoresStatus(prev => ({
          ...prev,
          [themeId]: {
            ...(prev[themeId] || {}),
            isSeeded: false,
            categoriesCount: 0,
            productsCount: 0,
            previewUrl: '',
          },
        }));
        toast.update(toastId, {
          render: res.data?.message || `Demo store for ${themeId} (${subdomain}) deleted successfully!`,
          type: 'success',
          isLoading: false,
          autoClose: 4000,
        });
        fetchGlobalSettings();
      }
    } catch (err) {
      console.error('Failed to delete demo store', err);
      const errMsg = err.response?.data?.message || err.message || 'Failed to delete demo store';
      toast.update(toastId, {
        render: errMsg,
        type: 'error',
        isLoading: false,
        autoClose: 5000,
      });
    } finally {
      setDeletingThemeId(null);
      setConfirmModal(prev => ({ ...prev, isOpen: false, isLoading: false }));
    }
  };

  const promptDeleteAllDemoStores = () => {
    setConfirmModal({
      isOpen: true,
      title: 'Delete ALL 5 Demo Stores?',
      message: (
        <span>
          Are you sure you want to delete <strong className="text-slate-900 font-semibold">ALL 5 demo stores</strong> (<code className="font-mono font-bold text-slate-600 bg-slate-50 border border-slate-100 px-1.5 py-0.5 rounded">store1 – store5</code>)?
        </span>
      ),
      details: 'This will permanently delete 5 demo tenants, 75 categories, 2,250 demo products, and clear all live demo preview links.',
      confirmText: 'Yes, Delete All 5 Stores',
      cancelText: 'Cancel',
      variant: 'danger',
      isLoading: false,
      onConfirm: executeDeleteAllDemoStores,
    });
  };

  const executeDeleteAllDemoStores = async () => {
    setConfirmModal(prev => ({ ...prev, isLoading: true }));
    const toastId = toast.loading('Deleting all 5 demo stores and preview links...');
    try {
      setIsDeletingAll(true);
      const res = await api.delete('/seed/delete-all-demo-stores');
      if (res.status >= 200 && res.status < 300) {
        setThemePreviews({
          'design-01': '',
          'design-02': '',
          'design-03': '',
          'design-04': '',
          'design-05': '',
          'design-06': '',
        });
        setDemoStoresStatus(prev => {
          const updated = { ...prev };
          ['design-01', 'design-02', 'design-03', 'design-04', 'design-05', 'design-06'].forEach(tid => {
            updated[tid] = { ...(updated[tid] || {}), isSeeded: false, categoriesCount: 0, productsCount: 0, previewUrl: '' };
          });
          return updated;
        });
        toast.update(toastId, {
          render: res.data?.message || 'All 5 demo stores and preview links deleted successfully!',
          type: 'success',
          isLoading: false,
          autoClose: 4000,
        });
        fetchGlobalSettings();
      }
    } catch (err) {
      console.error('Failed to delete all demo stores', err);
      const errMsg = err.response?.data?.message || err.message || 'Failed to clear all demo stores';
      toast.update(toastId, {
        render: errMsg,
        type: 'error',
        isLoading: false,
        autoClose: 5000,
      });
    } finally {
      setIsDeletingAll(false);
      setConfirmModal(prev => ({ ...prev, isOpen: false, isLoading: false }));
    }
  };

  useEffect(() => {
    if (!socket) return;
    const handleSeedProgress = (payload) => {
      if (!payload) return;
      setSeedProgress(payload);

      if (payload.status === 'running') {
        if (seedToastRef.current) {
          toast.update(seedToastRef.current, {
            render: `Seeding ${payload.percent ?? 0}% — ${payload.stage || 'Working...'}`,
            isLoading: true,
          });
        }
      } else if (payload.status === 'done') {
        if (seedToastRef.current) {
          toast.update(seedToastRef.current, {
            render: payload.stage || 'Seeding completed (100%)!',
            type: 'success',
            isLoading: false,
            autoClose: 4500,
          });
          seedToastRef.current = null;
        } else {
          toast.success(payload.stage || 'Seeding completed (100%)!');
        }
        setSeedingShowcaseKey(null);
        setIsSeedingAllShowcase(false);
        fetchGlobalSettings();
        setTimeout(() => setSeedProgress(null), 2000);
      } else if (payload.status === 'error') {
        if (seedToastRef.current) {
          toast.update(seedToastRef.current, {
            render: payload.error || payload.stage || 'Seeding failed',
            type: 'error',
            isLoading: false,
            autoClose: 5000,
          });
          seedToastRef.current = null;
        } else {
          toast.error(payload.error || 'Seeding failed');
        }
        setSeedingShowcaseKey(null);
        setIsSeedingAllShowcase(false);
        setSeedProgress(null);
      }
    };

    socket.on('seed_progress', handleSeedProgress);
    return () => {
      socket.off('seed_progress', handleSeedProgress);
    };
  }, [socket]);

  // Bangladesh Client Showcase Demo Stores Handlers (10 Categories, 100 Products Each)
  const handleSeedShowcaseStore = async (presetKey, subdomain, themeId) => {
    const toastId = toast.loading(`Starting ${presetKey} showcase store (0%)...`);
    seedToastRef.current = toastId;
    try {
      setSeedingShowcaseKey(presetKey);
      setSeedProgress({ scope: 'showcase_single', presetKey, percent: 5, stage: 'Starting...', status: 'running' });
      const res = await api.post('/seed/generate-demo-store', { presetKey, subdomain, themeId, async: true });
      if (res.status === 202) {
        // Handled asynchronously via Socket.IO seed_progress listener
        return;
      }
      if (res.status >= 200 && res.status < 300) {
        toast.update(toastId, {
          render: res.data?.message || 'Showcase demo store seeded with 10 categories & 100 products!',
          type: 'success',
          isLoading: false,
          autoClose: 4000,
        });
        seedToastRef.current = null;
        setSeedingShowcaseKey(null);
        setSeedProgress(null);
        fetchGlobalSettings();
      }
    } catch (err) {
      toast.update(toastId, {
        render: err.response?.data?.message || err.message || 'Failed to seed showcase store',
        type: 'error',
        isLoading: false,
        autoClose: 5000,
      });
      seedToastRef.current = null;
      setSeedingShowcaseKey(null);
      setSeedProgress(null);
    }
  };

  const handleSeedAllShowcaseStores = async () => {
    const toastId = toast.loading('Starting bulk seed for 14 showcase stores (0%)...');
    seedToastRef.current = toastId;
    try {
      setIsSeedingAllShowcase(true);
      setSeedProgress({ scope: 'showcase_all', percent: 2, stage: 'Starting 0/14 stores...', status: 'running', completedStores: 0, totalStores: 14 });
      const res = await api.post('/seed/generate-all-showcase-stores', { async: true });
      if (res.status === 202) {
        // Handled asynchronously via Socket.IO seed_progress listener
        return;
      }
      if (res.status >= 200 && res.status < 300) {
        toast.update(toastId, {
          render: res.data?.message || 'All 14 showcase stores seeded (100 products each)!',
          type: 'success',
          isLoading: false,
          autoClose: 5000,
        });
        seedToastRef.current = null;
        setIsSeedingAllShowcase(false);
        setSeedProgress(null);
        fetchGlobalSettings();
      }
    } catch (err) {
      toast.update(toastId, {
        render: err.response?.data?.message || err.message || 'Failed to seed showcase stores',
        type: 'error',
        isLoading: false,
        autoClose: 5000,
      });
      seedToastRef.current = null;
      setIsSeedingAllShowcase(false);
      setSeedProgress(null);
    }
  };

  const handleUpdateShowcaseSettings = async (presetKey, subdomain, updates) => {
    try {
      setUpdatingShowcaseKey(presetKey);
      const res = await api.patch('/seed/demo-store-settings', {
        presetKey,
        subdomain,
        ...updates,
      });
      if (res.status >= 200 && res.status < 300) {
        toast.success(res.data?.message || 'Demo store updated!');
        fetchGlobalSettings();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update demo store');
    } finally {
      setUpdatingShowcaseKey(null);
    }
  };

  const promptDeleteShowcaseStore = (presetKey, subdomain, name) => {
    setConfirmModal({
      isOpen: true,
      title: `Delete Showcase Demo Store (${name})?`,
      message: (
        <span>
          Are you sure you want to delete <strong className="text-slate-900 font-semibold">{name}</strong> (<code className="font-mono font-bold text-slate-600 bg-slate-50 border border-slate-100 px-1.5 py-0.5 rounded">{subdomain}</code>)?
        </span>
      ),
      details: 'All 10 categories, 100 demo products, and the demo tenant will be permanently deleted.',
      confirmText: 'Yes, Delete Store',
      cancelText: 'Cancel',
      variant: 'danger',
      isLoading: false,
      onConfirm: async () => {
        setConfirmModal(prev => ({ ...prev, isLoading: true }));
        const toastId = toast.loading(`Deleting ${name}...`);
        try {
          setDeletingShowcaseKey(presetKey);
          const res = await api.delete('/seed/delete-demo-store', { data: { presetKey, subdomain } });
          if (res.status >= 200 && res.status < 300) {
            toast.update(toastId, {
              render: res.data?.message || `${name} deleted successfully!`,
              type: 'success',
              isLoading: false,
              autoClose: 3500,
            });
            fetchGlobalSettings();
          }
        } catch (err) {
          toast.update(toastId, {
            render: err.response?.data?.message || 'Failed to delete showcase store',
            type: 'error',
            isLoading: false,
            autoClose: 4500,
          });
        } finally {
          setDeletingShowcaseKey(null);
          setConfirmModal(prev => ({ ...prev, isOpen: false, isLoading: false }));
        }
      },
    });
  };

  const promptDeleteAllShowcaseStores = () => {
    setConfirmModal({
      isOpen: true,
      title: 'Delete ALL 14 Bangladesh Showcase Stores?',
      message: 'This will delete all 14 client showcase demo stores (140 categories, 1,400 products).',
      details: 'Your theme preview stores (store1–store6) will not be affected.',
      confirmText: 'Yes, Clear All Showcase',
      cancelText: 'Cancel',
      variant: 'danger',
      isLoading: false,
      onConfirm: async () => {
        setConfirmModal(prev => ({ ...prev, isLoading: true }));
        const toastId = toast.loading('Deleting all showcase demo stores...');
        try {
          setIsDeletingAllShowcase(true);
          const res = await api.delete('/seed/delete-all-showcase-stores');
          if (res.status >= 200 && res.status < 300) {
            toast.update(toastId, {
              render: res.data?.message || 'All showcase stores deleted!',
              type: 'success',
              isLoading: false,
              autoClose: 3500,
            });
            fetchGlobalSettings();
          }
        } catch (err) {
          toast.update(toastId, {
            render: err.response?.data?.message || 'Failed to delete showcase stores',
            type: 'error',
            isLoading: false,
            autoClose: 4500,
          });
        } finally {
          setIsDeletingAllShowcase(false);
          setConfirmModal(prev => ({ ...prev, isOpen: false, isLoading: false }));
        }
      },
    });
  };

  const copyToClipboard = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} copied!`);
    } catch {
      toast.error('Failed to copy');
    }
  };

  const handleAddOrUpdateAccount = (e) => {
    e.preventDefault();
    if (!accountForm.accountNumber) {
      toast.error('Account Number is required');
      return;
    }
    if (editingAccount) {
      setPlatformAccounts(prev => prev.map(acc => acc.id === editingAccount.id ? { ...accountForm, id: acc.id } : acc));
      toast.info('Account updated in list. Click Save Changes to publish.');
    } else {
      const newAcc = { ...accountForm, id: Date.now().toString() };
      setPlatformAccounts(prev => [...prev, newAcc]);
      toast.info('Account added to list. Click Save Changes to publish.');
    }
    setShowAddAccountModal(false);
    setEditingAccount(null);
  };

  const handleRemoveAccount = (id) => {
    setPlatformAccounts(prev => prev.filter(a => a.id !== id));
    toast.info('Account removed. Click Save Changes to publish.');
  };

  const toggleAccountActive = (id) => {
    setPlatformAccounts(prev => prev.map(a => a.id === id ? { ...a, isActive: !a.isActive } : a));
  };

  const handleMoveAccount = (index, direction) => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= platformAccounts.length) return;
    const updated = [...platformAccounts];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    setPlatformAccounts(updated);
    toast.info(`Moved account to position #${targetIndex + 1}. Click Save Changes to publish.`);
  };

  return (
    <div className="space-y-6 sm:space-y-8 w-full animate-fade-in pb-12">
      <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Global Settings</h1>
          <p className="text-slate-500 mt-1 text-sm">Configure core platform configurations, default limits, platform tracking, and payment accounts.</p>
        </div>
        <button 
          onClick={handleSave}
          disabled={isSaving}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-medium shadow-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-70 w-full sm:w-auto shrink-0 cursor-pointer"
        >
          {isSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {isSaving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
        {/* Sidebar Navigation - Scrollable horizontal tabs on mobile, vertical on desktop */}
        <div className="w-full lg:w-64 flex-shrink-0 flex lg:flex-col overflow-x-auto lg:overflow-visible gap-2 pb-2 lg:pb-0">
          <button 
            onClick={() => setActiveTab('general')}
            className={`flex items-center gap-2.5 sm:gap-3 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-medium transition-all whitespace-nowrap lg:whitespace-normal shrink-0 lg:w-full cursor-pointer ${
              activeTab === 'general' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Globe className={`w-4 h-4 sm:w-5 sm:h-5 ${activeTab === 'general' ? 'text-blue-600' : 'text-slate-400'}`} />
            General Settings
          </button>
          <button 
            onClick={() => setActiveTab('system')}
            className={`flex items-center gap-2.5 sm:gap-3 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-medium transition-all whitespace-nowrap lg:whitespace-normal shrink-0 lg:w-full cursor-pointer ${
              activeTab === 'system' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Server className={`w-4 h-4 sm:w-5 sm:h-5 ${activeTab === 'system' ? 'text-blue-600' : 'text-slate-400'}`} />
            System & Limits
          </button>
          <button 
            onClick={() => setActiveTab('security')}
            className={`flex items-center gap-2.5 sm:gap-3 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-medium transition-all whitespace-nowrap lg:whitespace-normal shrink-0 lg:w-full cursor-pointer ${
              activeTab === 'security' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Shield className={`w-4 h-4 sm:w-5 sm:h-5 ${activeTab === 'security' ? 'text-blue-600' : 'text-slate-400'}`} />
            Security Rules
          </button>
          <button 
            onClick={() => setActiveTab('tracking')}
            className={`flex items-center gap-2.5 sm:gap-3 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-medium transition-all whitespace-nowrap lg:whitespace-normal shrink-0 lg:w-full cursor-pointer ${
              activeTab === 'tracking' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Activity className={`w-4 h-4 sm:w-5 sm:h-5 ${activeTab === 'tracking' ? 'text-blue-600' : 'text-slate-400'}`} />
            Platform Tracking
          </button>
          <button 
            onClick={() => setActiveTab('themes')}
            className={`flex items-center gap-2.5 sm:gap-3 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-medium transition-all whitespace-nowrap lg:whitespace-normal shrink-0 lg:w-full cursor-pointer ${
              activeTab === 'themes' ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Palette className={`w-4 h-4 sm:w-5 sm:h-5 ${activeTab === 'themes' ? 'text-blue-600' : 'text-slate-400'}`} />
            Theme Preview Links
          </button>
          <button 
            onClick={() => setActiveTab('payments')}
            className={`flex items-center gap-2.5 sm:gap-3 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-medium transition-all whitespace-nowrap lg:whitespace-normal shrink-0 lg:w-full cursor-pointer ${
              activeTab === 'payments' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Wallet className={`w-4 h-4 sm:w-5 sm:h-5 ${activeTab === 'payments' ? 'text-blue-600' : 'text-slate-400'}`} />
            Platform Payment Accounts
          </button>
          <button 
            onClick={() => setActiveTab('couriers')}
            className={`flex items-center gap-2.5 sm:gap-3 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-medium transition-all whitespace-nowrap lg:whitespace-normal shrink-0 lg:w-full cursor-pointer ${
              activeTab === 'couriers' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Truck className={`w-4 h-4 sm:w-5 sm:h-5 ${activeTab === 'couriers' ? 'text-blue-600' : 'text-slate-400'}`} />
            Couriers Setup
          </button>
          <button 
            onClick={() => setActiveTab('social')}
            className={`flex items-center gap-2.5 sm:gap-3 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-medium transition-all whitespace-nowrap lg:whitespace-normal shrink-0 lg:w-full cursor-pointer ${
              activeTab === 'social' ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Share2 className={`w-4 h-4 sm:w-5 sm:h-5 ${activeTab === 'social' ? 'text-blue-600' : 'text-slate-400'}`} />
            Social Media Links
          </button>
          <button 
            onClick={() => setActiveTab('affiliate')}
            className={`flex items-center gap-2.5 sm:gap-3 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-medium transition-all whitespace-nowrap lg:whitespace-normal shrink-0 lg:w-full cursor-pointer ${
              activeTab === 'affiliate' ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Users className={`w-4 h-4 sm:w-5 sm:h-5 ${activeTab === 'affiliate' ? 'text-blue-600' : 'text-slate-400'}`} />
            Affiliate Program
          </button>
          <button 
            onClick={() => setActiveTab('videos')}
            className={`flex items-center gap-2.5 sm:gap-3 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-medium transition-all whitespace-nowrap lg:whitespace-normal shrink-0 lg:w-full cursor-pointer ${
              activeTab === 'videos' ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Video className={`w-4 h-4 sm:w-5 sm:h-5 ${activeTab === 'videos' ? 'text-blue-600' : 'text-slate-400'}`} />
            Demonstration Videos
          </button>
          <button 
            onClick={() => setActiveTab('resource')}
            className={`flex items-center gap-2.5 sm:gap-3 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-medium transition-all whitespace-nowrap lg:whitespace-normal shrink-0 lg:w-full cursor-pointer ${
              activeTab === 'resource' ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <HardDrive className={`w-4 h-4 sm:w-5 sm:h-5 ${activeTab === 'resource' ? 'text-blue-600' : 'text-slate-400'}`} />
            Resource & Bandwidth Management
          </button>
          <button 
            onClick={() => setActiveTab('fcm')}
            className={`flex items-center gap-2.5 sm:gap-3 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-medium transition-all whitespace-nowrap lg:whitespace-normal shrink-0 lg:w-full cursor-pointer ${
              activeTab === 'fcm' ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Bell className={`w-4 h-4 sm:w-5 sm:h-5 ${activeTab === 'fcm' ? 'text-blue-600' : 'text-slate-400'}`} />
            Push Notifications (FCM)
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 min-w-0 bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden min-h-[500px]">
          {activeTab === 'general' && (
            <div className="p-4 sm:p-6 lg:p-8 space-y-6 animate-fade-in">
              <h2 className="text-lg font-semibold text-slate-800 mb-6 border-b border-slate-100 pb-4">General Platform Information</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Platform Name</label>
                  <input 
                    type="text" 
                    value={formData.platformName}
                    onChange={(e) => setFormData({...formData, platformName: e.target.value})}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Support Email</label>
                  <input 
                    type="email" 
                    value={formData.supportEmail}
                    onChange={(e) => setFormData({...formData, supportEmail: e.target.value})}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Default Currency</label>
                  <select 
                    value={formData.currency}
                    onChange={(e) => setFormData({...formData, currency: e.target.value})}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="BDT">BDT (৳)</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Default Timezone</label>
                  <select 
                    value={formData.timezone}
                    onChange={(e) => setFormData({...formData, timezone: e.target.value})}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  >
                    <option value="UTC+06:00">UTC+06:00 Dhaka</option>
                    <option value="UTC+00:00">UTC+00:00 London</option>
                    <option value="UTC-05:00">UTC-05:00 New York</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'couriers' && (
            <div className="p-8 space-y-6 animate-fade-in">
              <h2 className="text-lg font-semibold text-slate-800 mb-6 border-b border-slate-100 pb-4">Couriers Visibility & Badges</h2>
              <div className="space-y-4">
                {formData.couriers.map((courier, index) => (
                  <div key={courier.id} className="p-4 border border-slate-200 rounded-xl bg-slate-50 flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-slate-800 capitalize">{courier.id}</h3>
                      </div>
                      <div className="flex items-center gap-4">
                        <select
                          value={courier.badge}
                          onChange={(e) => {
                            const newCouriers = [...formData.couriers];
                            newCouriers[index].badge = e.target.value;
                            setFormData({ ...formData, couriers: newCouriers });
                          }}
                          className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none"
                        >
                          <option value="none">No Badge</option>
                          <option value="new">NEW</option>
                          <option value="beta">BETA</option>
                        </select>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            className="sr-only peer"
                            checked={courier.isActive}
                            onChange={(e) => {
                              const newCouriers = [...formData.couriers];
                              newCouriers[index].isActive = e.target.checked;
                              setFormData({ ...formData, couriers: newCouriers });
                            }}
                          />
                          <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                      </div>
                    </div>
                    {!courier.isActive && (
                      <div className="w-full">
                        <input
                          type="text"
                          placeholder="Inactive Message (e.g., 'Will be available very soon')"
                          value={courier.message || ''}
                          onChange={(e) => {
                            const newCouriers = [...formData.couriers];
                            newCouriers[index].message = e.target.value;
                            setFormData({ ...formData, couriers: newCouriers });
                          }}
                          className="w-full px-4 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <h2 className="text-lg font-semibold text-slate-800 mb-6 mt-12 border-b border-slate-100 pb-4">Sidebar Items Status (Merchant)</h2>
              <div className="space-y-4">
                {formData.sidebarMenu.map((menuItem, index) => (
                  <div key={menuItem.id} className="p-4 border border-slate-200 rounded-xl bg-slate-50 flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-slate-800 capitalize">
                          {menuItem.id === 'manualOrders' ? 'Manual Order' :
                           menuItem.id === 'fraudCheck' ? 'Fraud Check' : 
                           menuItem.id === 'checkoutLeads' ? 'Checkout Leads' : 
                           menuItem.id === 'apiKeys' ? 'API Keys' : menuItem.id}
                        </h3>
                      </div>
                      <div className="flex items-center gap-4">
                        <select
                          value={menuItem.badge}
                          onChange={(e) => {
                            const newMenu = [...formData.sidebarMenu];
                            newMenu[index].badge = e.target.value;
                            setFormData({ ...formData, sidebarMenu: newMenu });
                          }}
                          className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none"
                        >
                          <option value="none">No Badge</option>
                          <option value="new">NEW</option>
                          <option value="beta">BETA</option>
                        </select>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            className="sr-only peer"
                            checked={menuItem.isActive}
                            onChange={(e) => {
                              const newMenu = [...formData.sidebarMenu];
                              newMenu[index].isActive = e.target.checked;
                              setFormData({ ...formData, sidebarMenu: newMenu });
                            }}
                          />
                          <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                      </div>
                    </div>
                    {!menuItem.isActive && (
                      <div className="w-full">
                        <input
                          type="text"
                          placeholder="Inactive Message (e.g., 'Will be available very soon')"
                          value={menuItem.message || ''}
                          onChange={(e) => {
                            const newMenu = [...formData.sidebarMenu];
                            newMenu[index].message = e.target.value;
                            setFormData({ ...formData, sidebarMenu: newMenu });
                          }}
                          className="w-full px-4 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'system' && (
            <div className="p-8 space-y-6 animate-fade-in">
              <h2 className="text-lg font-semibold text-slate-800 mb-6 border-b border-slate-100 pb-4">System Operations</h2>
              
              <div className="space-y-6">
                <div className="flex items-center justify-between p-4 border border-slate-200 rounded-xl bg-slate-50">
                  <div>
                    <h3 className="font-semibold text-slate-800">Maintenance Mode</h3>
                    <p className="text-sm text-slate-500">Disable access for all tenants while performing updates.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={formData.maintenanceMode} onChange={(e) => setFormData({...formData, maintenanceMode: e.target.checked})} />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
                
                <div className="space-y-2 max-w-md">
                  <label className="text-sm font-medium text-slate-700">Maximum Allowed Tenants</label>
                  <input 
                    type="number" 
                    value={formData.maxTenants}
                    onChange={(e) => setFormData({...formData, maxTenants: e.target.value})}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                  <p className="text-xs text-slate-500">Hard limit on how many separate tenants can exist on this installation.</p>
                </div>

                <div className="border-t border-slate-100 pt-6 space-y-4">
                  <div className="flex items-center justify-between p-4 border border-slate-200 rounded-xl bg-slate-50">
                    <div>
                      <h3 className="font-semibold text-slate-800">Auto-Deliver Confirmed Orders</h3>
                      <p className="text-sm text-slate-500">Automatically mark confirmed orders as delivered after the configured number of days for all merchants.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={formData.autoDeliverEnabled}
                        onChange={(e) => setFormData({...formData, autoDeliverEnabled: e.target.checked})}
                      />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>

                  {formData.autoDeliverEnabled && (
                    <div className="space-y-2 max-w-md">
                      <label className="text-sm font-medium text-slate-700">Auto-Deliver After (Days)</label>
                      <input
                        type="number"
                        min={1}
                        max={365}
                        value={formData.autoDeliverAfterDays}
                        onChange={(e) => setFormData({...formData, autoDeliverAfterDays: Math.max(1, Number(e.target.value) || 1)})}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                      />
                      <p className="text-xs text-slate-500">Orders remaining in Confirmed status beyond this many days will automatically switch to Delivered.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="p-8 space-y-6 animate-fade-in">
              <h2 className="text-lg font-semibold text-slate-800 mb-6 border-b border-slate-100 pb-4">Security Rules</h2>
              
              <div className="space-y-6">
                <div className="flex items-center justify-between p-4 border border-slate-200 rounded-xl bg-slate-50">
                  <div>
                    <h3 className="font-semibold text-slate-800">Allow New Tenant Registrations</h3>
                    <p className="text-sm text-slate-500">Enable or disable open signups for new merchants.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={formData.allowRegistration} onChange={(e) => setFormData({...formData, allowRegistration: e.target.checked})} />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'tracking' && (
            <div className="p-8 space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-slate-800">Platform-Level Marketing & Tracking</h2>
                <button
                  type="button"
                  onClick={() => setTrackingDocModal('all')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold transition-colors self-start sm:self-auto"
                >
                  <BookOpen className="w-3.5 h-3.5 text-slate-500" />
                  Complete Setup Documentation
                </button>
              </div>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-slate-600 flex-shrink-0 mt-0.5" />
                <div className="text-xs text-slate-700 leading-relaxed">
                  <strong className="font-semibold text-slate-900">STRICT PLATFORM SCOPE:</strong> Tracking IDs configured here apply <strong>ONLY</strong> to central SaaS platform public landing pages. Platform tracking credentials will <strong>NEVER</strong> appear or fire on merchant storefronts.
                </div>
              </div>

              {isLoadingTracking ? (
                <div className="py-12 flex justify-center">
                  <RefreshCw className="w-6 h-6 text-blue-600 animate-spin" />
                </div>
              ) : (
                <div className="space-y-6 pt-2">
                  {/* GA4 */}
                  <div className="p-5 border border-slate-200 rounded-xl bg-slate-50/50 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold text-slate-800">Platform Google Analytics 4 (GA4)</h3>
                          <button
                            type="button"
                            onClick={() => setTrackingDocModal('ga4')}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded-full transition-colors"
                          >
                            <HelpCircle className="w-3 h-3" /> How to find ID?
                          </button>
                        </div>
                        <p className="text-xs text-slate-500">Track central SaaS product visitors and conversion funnels</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          className="sr-only peer" 
                          checked={platformTracking.googleAnalytics.enabled} 
                          onChange={(e) => setPlatformTracking({
                            ...platformTracking,
                            googleAnalytics: { ...platformTracking.googleAnalytics, enabled: e.target.checked }
                          })} 
                        />
                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>
                    <input 
                      type="text" 
                      placeholder="Platform GA4 Measurement ID (e.g. G-XXXXXXXXXX)"
                      value={platformTracking.googleAnalytics.measurementId}
                      onChange={(e) => setPlatformTracking({
                        ...platformTracking,
                        googleAnalytics: { ...platformTracking.googleAnalytics, measurementId: e.target.value }
                      })}
                      className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    />
                  </div>

                  {/* Meta Pixel & Conversions API (CAPI) */}
                  <div className="p-6 border border-slate-200 rounded-2xl bg-slate-50/50 space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
                      <div>
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <h3 className="font-semibold text-slate-800 text-base">Platform Meta Pixel & Conversions API (CAPI)</h3>
                          <span className={`px-2.5 py-0.5 text-[11px] font-bold rounded-full border ${
                            platformTracking.metaPixel.enabled && platformTracking.metaPixel.pixelId
                              ? 'bg-slate-100 text-slate-800 border-slate-200'
                              : 'bg-slate-100 text-slate-500 border-slate-200'
                          }`}>
                            Pixel: {platformTracking.metaPixel.enabled && platformTracking.metaPixel.pixelId ? 'Active' : 'Off'}
                          </span>
                          <span className={`px-2.5 py-0.5 text-[11px] font-bold rounded-full border ${
                            platformTracking.metaPixel.capiEnabled && platformTracking.metaPixel.pixelId && platformTracking.metaPixel.hasCapiToken
                              ? 'bg-slate-100 text-slate-800 border-slate-200'
                              : 'bg-slate-100 text-slate-500 border-slate-200'
                          }`}>
                            CAPI: {platformTracking.metaPixel.capiEnabled && platformTracking.metaPixel.hasCapiToken ? 'Active' : platformTracking.metaPixel.capiEnabled ? 'Token Missing' : 'Off'}
                          </span>
                          <button
                            type="button"
                            onClick={() => setTrackingDocModal('meta_overview')}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded-full transition-colors"
                          >
                            <HelpCircle className="w-3 h-3" /> Setup Guide
                          </button>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">Track MASH ECO platform acquisition, trial signups, checkouts & verified subscription purchases with browser + server deduplication.</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer shrink-0">
                        <input 
                          type="checkbox" 
                          className="sr-only peer" 
                          checked={platformTracking.metaPixel.enabled} 
                          onChange={(e) => setPlatformTracking({
                            ...platformTracking,
                            metaPixel: { ...platformTracking.metaPixel, enabled: e.target.checked }
                          })} 
                        />
                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="text-xs font-semibold text-slate-700">Meta Pixel ID</label>
                          <button
                            type="button"
                            onClick={() => setTrackingDocModal('pixel_id')}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-800"
                          >
                            <HelpCircle className="w-3 h-3" /> Where to find?
                          </button>
                        </div>
                        <input 
                          type="text" 
                          placeholder="e.g. 2265980240655799"
                          value={platformTracking.metaPixel.pixelId}
                          onChange={(e) => setPlatformTracking({
                            ...platformTracking,
                            metaPixel: { ...platformTracking.metaPixel, pixelId: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="text-xs font-semibold text-slate-700">Meta Graph API Version</label>
                          <button
                            type="button"
                            onClick={() => setTrackingDocModal('graph_version')}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-800"
                          >
                            <HelpCircle className="w-3 h-3" /> Which version?
                          </button>
                        </div>
                        <select
                          value={platformTracking.metaPixel.graphApiVersion || 'v21.0'}
                          onChange={(e) => setPlatformTracking({
                            ...platformTracking,
                            metaPixel: { ...platformTracking.metaPixel, graphApiVersion: e.target.value }
                          })}
                          className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                        >
                          <option value="v22.0">v22.0 (Latest)</option>
                          <option value="v21.0">v21.0 (Recommended)</option>
                          <option value="v20.0">v20.0</option>
                          <option value="v19.0">v19.0</option>
                        </select>
                      </div>
                    </div>

                    {/* Server-Side CAPI Section */}
                    <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                              <Lock className="w-4 h-4 text-slate-600" />
                              Server-Side Conversions API (CAPI)
                            </h4>
                            <button
                              type="button"
                              onClick={() => setTrackingDocModal('capi_token')}
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded-full transition-colors"
                            >
                              <HelpCircle className="w-3 h-3" /> How to get Token?
                            </button>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">Authoritative server conversion events dispatched directly to Meta Graph API (AES-256 encrypted at rest).</p>
                        </div>

                        <div className="flex items-center gap-3 self-end sm:self-auto">
                          {/* Segmented Mode Selector */}
                          <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg text-xs font-medium border border-slate-200/80">
                            <button
                              type="button"
                              onClick={() => setPlatformTracking({
                                ...platformTracking,
                                metaPixel: { ...platformTracking.metaPixel, mode: 'live' }
                              })}
                              className={`px-3 py-1 rounded-md transition-all cursor-pointer flex items-center gap-1.5 ${
                                platformTracking.metaPixel.mode === 'live'
                                  ? 'bg-white text-slate-900 font-semibold shadow-xs'
                                  : 'text-slate-500 hover:text-slate-900'
                              }`}
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                              Live
                            </button>
                            <button
                              type="button"
                              onClick={() => setPlatformTracking({
                                ...platformTracking,
                                metaPixel: { ...platformTracking.metaPixel, mode: 'test' }
                              })}
                              className={`px-3 py-1 rounded-md transition-all cursor-pointer flex items-center gap-1.5 ${
                                platformTracking.metaPixel.mode === 'test'
                                  ? 'bg-white text-slate-900 font-semibold shadow-xs'
                                  : 'text-slate-500 hover:text-slate-900'
                              }`}
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                              Test
                            </button>
                          </div>

                          {/* Main CAPI Toggle */}
                          <label className="relative inline-flex items-center cursor-pointer shrink-0">
                            <input
                              type="checkbox"
                              className="sr-only peer"
                              checked={platformTracking.metaPixel.capiEnabled}
                              onChange={(e) => setPlatformTracking({
                                ...platformTracking,
                                metaPixel: { ...platformTracking.metaPixel, capiEnabled: e.target.checked }
                              })}
                            />
                            <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                          </label>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <div className="flex items-center gap-2">
                              <label className="text-xs font-semibold text-slate-700">CAPI Access Token</label>
                              <button
                                type="button"
                                onClick={() => setTrackingDocModal('capi_token')}
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-800"
                              >
                                <HelpCircle className="w-3 h-3" /> Guide
                              </button>
                            </div>
                            {platformTracking.metaPixel.hasCapiToken && !platformTracking.metaPixel.clearCapiToken && (
                              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded">
                                Configured: {platformTracking.metaPixel.capiTokenMasked || '••••••••'}
                              </span>
                            )}
                          </div>
                          <input
                            type="password"
                            autoComplete="new-password"
                            placeholder={
                              platformTracking.metaPixel.hasCapiToken
                                ? 'Enter new token to rotate / replace existing'
                                : 'Paste Meta Conversions API Access Token'
                            }
                            value={platformTracking.metaPixel.capiAccessToken}
                            onChange={(e) => setPlatformTracking({
                              ...platformTracking,
                              metaPixel: {
                                ...platformTracking.metaPixel,
                                capiAccessToken: e.target.value,
                                clearCapiToken: false,
                              }
                            })}
                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                          />
                          {platformTracking.metaPixel.hasCapiToken && (
                            <div className="mt-1.5 flex items-center justify-between">
                              <span className="text-[11px] text-slate-400">Stored encrypted; raw token is never displayed.</span>
                              <button
                                type="button"
                                onClick={() => setPlatformTracking({
                                  ...platformTracking,
                                  metaPixel: {
                                    ...platformTracking.metaPixel,
                                    capiAccessToken: '',
                                    clearCapiToken: !platformTracking.metaPixel.clearCapiToken,
                                  }
                                })}
                                className={`text-[11px] font-semibold px-2 py-0.5 rounded transition-colors ${
                                  platformTracking.metaPixel.clearCapiToken
                                    ? 'bg-red-100 text-red-700'
                                    : 'text-red-600 hover:bg-red-50'
                                }`}
                              >
                                {platformTracking.metaPixel.clearCapiToken ? 'Will Clear on Save (Undo)' : 'Clear Saved Token'}
                              </button>
                            </div>
                          )}
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <div className="flex items-center gap-1.5">
                              <label className="text-xs font-semibold text-slate-700">Test Event Code</label>
                              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                platformTracking.metaPixel.mode === 'test'
                                  ? 'bg-slate-200 text-slate-800 border border-slate-300'
                                  : 'bg-slate-100 text-slate-500'
                              }`}>
                                {platformTracking.metaPixel.mode === 'test' ? 'Active in Test Mode' : 'Inactive in Live Mode'}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => setTrackingDocModal('test_event_code')}
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-800"
                            >
                              <HelpCircle className="w-3 h-3" /> Where to find?
                            </button>
                          </div>
                          <input
                            type="text"
                            placeholder={
                              platformTracking.metaPixel.mode === 'test'
                                ? 'e.g. TEST12345 (Required for Test Mode)'
                                : 'e.g. TEST12345 (Switch to Test Mode to activate)'
                            }
                            value={platformTracking.metaPixel.testEventCode || ''}
                            onChange={(e) => setPlatformTracking({
                              ...platformTracking,
                              metaPixel: { ...platformTracking.metaPixel, testEventCode: e.target.value }
                            })}
                            className={`w-full px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:ring-2 border transition-all ${
                              platformTracking.metaPixel.mode === 'test'
                                ? 'border-slate-300 bg-white focus:ring-blue-500/30'
                                : 'border-slate-200 bg-slate-50 focus:ring-blue-500/50 opacity-80'
                            }`}
                          />
                          <p className="text-[11px] text-slate-400 mt-1">
                            {platformTracking.metaPixel.mode === 'test'
                              ? 'Events with this Test Code appear in Meta Events Manager → Test Events tab.'
                              : 'In Live Mode, events are sent directly for ad optimization without test codes.'}
                          </p>
                        </div>
                      </div>

                      {/* Event Level Toggles */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-2">Individual Platform Events Enabled</label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                          {[
                            { key: 'PageView', label: 'PageView' },
                            { key: 'ViewContent', label: 'ViewContent' },
                            { key: 'CompleteRegistration', label: 'CompleteRegistration' },
                            { key: 'StartTrial', label: 'StartTrial' },
                            { key: 'InitiateCheckout', label: 'InitiateCheckout' },
                            { key: 'Purchase', label: 'Purchase (Verified)' },
                            { key: 'Contact', label: 'Contact' },
                          ].map((evt) => {
                            const checked = platformTracking.metaPixel.events?.[evt.key] ?? true;
                            return (
                              <label
                                key={evt.key}
                                className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                                  checked
                                    ? 'bg-white border-slate-300 text-slate-900'
                                    : 'bg-slate-50 border-slate-200 text-slate-500'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={(e) => setPlatformTracking({
                                    ...platformTracking,
                                    metaPixel: {
                                      ...platformTracking.metaPixel,
                                      events: {
                                        ...platformTracking.metaPixel.events,
                                        [evt.key]: e.target.checked,
                                      },
                                    },
                                  })}
                                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                />
                                <span className="truncate">{evt.label}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>

                      {/* Connection Test & Diagnostics */}
                      <div className="pt-3 border-t border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
                        <div className="text-xs text-slate-600 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-slate-700">Last Test:</span>
                            {platformTracking.metaPixel.diagnostics?.lastTestAt ? (
                              <span className={`px-2 py-0.5 rounded font-medium ${
                                platformTracking.metaPixel.diagnostics.lastTestStatus === 'success'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-red-50 text-red-700'
                              }`}>
                                {platformTracking.metaPixel.diagnostics.lastTestStatus.toUpperCase()} — {new Date(platformTracking.metaPixel.diagnostics.lastTestAt).toLocaleString()}
                              </span>
                            ) : (
                              <span className="text-slate-400">Not tested yet</span>
                            )}
                          </div>
                          {platformTracking.metaPixel.diagnostics?.lastTestMessage && (
                            <p className="text-[11px] text-slate-500 max-w-xl">{platformTracking.metaPixel.diagnostics.lastTestMessage}</p>
                          )}
                          {platformTracking.metaPixel.diagnostics?.lastEventAt && (
                            <p className="text-[11px] text-slate-500">
                              Last Delivery: <strong>{platformTracking.metaPixel.diagnostics.lastEventName}</strong> ({platformTracking.metaPixel.diagnostics.lastEventStatus}) at {new Date(platformTracking.metaPixel.diagnostics.lastEventAt).toLocaleString()}
                            </p>
                          )}
                          {platformTracking.metaPixel.diagnostics?.lastErrorMessage && (
                            <p className="text-[11px] text-red-600">
                              Last Error: {platformTracking.metaPixel.diagnostics.lastErrorMessage}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={handleTestPlatformCapi}
                          disabled={isTestingCapi}
                          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl flex items-center gap-2 shrink-0 disabled:opacity-60 transition-colors"
                        >
                          <Zap className="w-3.5 h-3.5" />
                          {isTestingCapi ? 'Sending Test Event...' : 'Test CAPI Connection'}
                        </button>
                      </div>

                      {recentTrackingEvents.length > 0 && (
                        <div className="pt-3 border-t border-slate-100">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <h5 className="text-xs font-semibold text-slate-700">Recent Server CAPI Deliveries</h5>
                              <span className="text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded-full">
                                Latest {recentTrackingEvents.length} Events (Auto-pruned to 100 max)
                              </span>
                            </div>
                            <span className="text-[11px] text-slate-400">
                              Older events automatically deleted
                            </span>
                          </div>
                          <div className="max-h-64 sm:max-h-80 overflow-y-auto overflow-x-auto border border-slate-100 rounded-lg">
                            <table className="w-full text-[11px] text-left">
                              <thead className="bg-slate-50 text-slate-500 sticky top-0 shadow-2xs">
                                <tr>
                                  <th className="py-1.5 px-2.5 font-medium">Event</th>
                                  <th className="py-1.5 px-2.5 font-medium">Status</th>
                                  <th className="py-1.5 px-2.5 font-medium">HTTP / Trace</th>
                                  <th className="py-1.5 px-2.5 font-medium">Time</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {recentTrackingEvents.map((ev) => (
                                  <tr key={ev._id || ev.eventId} className="hover:bg-slate-50/70">
                                    <td className="py-1.5 px-2.5 font-medium text-slate-800">{ev.eventName}</td>
                                    <td className="py-1.5 px-2.5">
                                      <span className={`px-1.5 py-0.5 rounded font-semibold ${
                                        ev.status === 'sent'
                                          ? 'bg-emerald-50 text-emerald-700'
                                          : ev.status === 'retry_scheduled'
                                          ? 'bg-amber-50 text-amber-700'
                                          : 'bg-red-50 text-red-700'
                                      }`}>
                                        {ev.status}
                                      </span>
                                    </td>
                                    <td className="py-1.5 px-2.5 text-slate-500 truncate max-w-[180px]" title={ev.errorMessage || ev.fbTraceId}>
                                      {ev.errorMessage ? ev.errorMessage : `${ev.httpStatus || '-'} ${ev.fbTraceId ? `(${ev.fbTraceId.slice(0, 10)})` : ''}`}
                                    </td>
                                    <td className="py-1.5 px-2.5 text-slate-400 whitespace-nowrap">
                                      {new Date(ev.sentAt || ev.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}{' '}
                                      {new Date(ev.sentAt || ev.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* GTM */}
                  <div className="p-5 border border-slate-200 rounded-xl bg-slate-50/50 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold text-slate-800">Platform Google Tag Manager (GTM)</h3>
                          <button
                            type="button"
                            onClick={() => setTrackingDocModal('gtm')}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded-full transition-colors"
                          >
                            <HelpCircle className="w-3 h-3" /> How to setup?
                          </button>
                        </div>
                        <p className="text-xs text-slate-500">Inject central platform analytics container</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          className="sr-only peer" 
                          checked={platformTracking.googleTagManager.enabled} 
                          onChange={(e) => setPlatformTracking({
                            ...platformTracking,
                            googleTagManager: { ...platformTracking.googleTagManager, enabled: e.target.checked }
                          })} 
                        />
                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>
                    <input 
                      type="text" 
                      placeholder="Platform GTM Container ID (e.g. GTM-XXXXXXX)"
                      value={platformTracking.googleTagManager.containerId}
                      onChange={(e) => setPlatformTracking({
                        ...platformTracking,
                        googleTagManager: { ...platformTracking.googleTagManager, containerId: e.target.value }
                      })}
                      className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'payments' && (
            <div className="p-8 space-y-6 animate-fade-in">
              <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-lg font-semibold text-slate-800">Platform Payment Accounts & Gateway Config</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Manage official platform payment numbers shown to merchants in their dashboard.</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingAccount(null);
                    setAccountForm({
                      provider: 'bKash',
                      type: 'Merchant',
                      accountNumber: '',
                      accountName: 'MASH ECO Platform',
                      bankName: '',
                      branchName: '',
                      instructions: 'Send money or payment to this account and submit your TrxID.',
                      isActive: true,
                    });
                    setShowAddAccountModal(true);
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-sm transition-colors"
                >
                  <Plus className="w-4 h-4" /> Add Payment Account
                </button>
              </div>

              {isLoadingPayments ? (
                <div className="py-12 flex justify-center">
                  <RefreshCw className="w-6 h-6 text-blue-600 animate-spin" />
                </div>
              ) : platformAccounts.length === 0 ? (
                <div className="py-12 text-center border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                  <Wallet className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-slate-700">No payment accounts configured</p>
                  <p className="text-xs text-slate-400 mt-1 mb-4">Click below to add bKash, Nagad, Bank, or EPS details for merchants.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingAccount(null);
                      setShowAddAccountModal(true);
                    }}
                    className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-xl"
                  >
                    + Add First Account
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {platformAccounts.map((acc, index) => (
                    <div
                      key={acc.id}
                      className="p-5 border border-slate-200 rounded-2xl bg-white shadow-sm flex flex-col justify-between space-y-4 relative group hover:border-blue-300 transition-all"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-lg bg-slate-900 text-white text-[11px] font-mono font-bold tracking-wider shadow-xs">
                              #{index + 1}
                            </span>
                            <MFSLogo provider={acc.provider} className="h-6 w-auto object-contain" />
                            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                              ({acc.type})
                            </span>
                          </div>

                          <label className="relative inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              className="sr-only peer"
                              checked={acc.isActive}
                              onChange={() => toggleAccountActive(acc.id)}
                            />
                            <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-green-600"></div>
                          </label>
                        </div>

                        <div className="text-lg font-extrabold text-slate-900 tracking-wider font-sans">{acc.accountNumber}</div>
                        {acc.accountName && <div className="text-xs font-medium text-slate-600 mt-0.5">{acc.accountName}</div>}
                        {acc.bankName && <div className="text-xs text-slate-500 mt-1">{acc.bankName} {acc.branchName ? `(${acc.branchName})` : ''}</div>}
                        {acc.instructions && <div className="text-xs text-slate-500 mt-2 italic bg-slate-50 p-2.5 rounded-lg border border-slate-100">{acc.instructions}</div>}
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                        {/* Serializing / Reordering Buttons */}
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={() => handleMoveAccount(index, 'up')}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-blue-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                            title="Move Up (Decrease Serial Position)"
                          >
                            <ArrowUp className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            disabled={index === platformAccounts.length - 1}
                            onClick={() => handleMoveAccount(index, 'down')}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-blue-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                            title="Move Down (Increase Serial Position)"
                          >
                            <ArrowDown className="w-4 h-4" />
                          </button>
                          <span className="text-[11px] font-bold text-slate-400 ml-1">
                            Pos #{index + 1}
                          </span>
                        </div>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingAccount(acc);
                              setAccountForm(acc);
                              setShowAddAccountModal(true);
                            }}
                            className="px-3 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveAccount(acc.id)}
                            className="px-3 py-1.5 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'themes' && (
            <div className="p-8 space-y-6 animate-fade-in">
              <div className="border-b border-slate-100 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 bg-slate-50 border border-slate-200 text-slate-600 rounded-xl">
                    <Palette className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-800">Theme Preview & Live Demo Stores</h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Auto-generate complete demo stores (15 categories, 30 products each, banners & policies) or configure dynamic preview links for merchants.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap self-start md:self-auto">
                  <button
                    type="button"
                    disabled={isSeedingAll || Boolean(seedingThemeId) || isDeletingAll || Boolean(deletingThemeId)}
                    onClick={handleSeedAllDemoStores}
                    className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2.5 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50 whitespace-nowrap cursor-pointer"
                  >
                    {isSeedingAll ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                    <span>{isSeedingAll ? 'Seeding All Stores (2,250 Prods)...' : 'Seed All 5 Stores'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={isSeedingAll || Boolean(seedingThemeId) || isDeletingAll || Boolean(deletingThemeId)}
                    onClick={promptDeleteAllDemoStores}
                    className="bg-white hover:bg-red-50 text-red-600 border border-slate-200 hover:border-red-200 text-xs font-bold px-3.5 py-2.5 rounded-lg flex items-center gap-1.5 transition-all disabled:opacity-50 whitespace-nowrap"
                    title="Delete all 5 demo stores and reset preview links"
                  >
                    {isDeletingAll ? <RefreshCw className="w-3.5 h-3.5 animate-spin text-red-600" /> : <Trash className="w-3.5 h-3.5 text-red-500" />}
                    <span>{isDeletingAll ? 'Clearing All...' : 'Clear All'}</span>
                  </button>
                </div>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-start gap-3.5">
                <Info className="w-5 h-5 text-slate-500 flex-shrink-0 mt-0.5" />
                <div className="text-xs text-slate-700 leading-relaxed space-y-1">
                  <p className="font-semibold text-slate-900">Admin Demo Store Control Center</p>
                  <p className="text-slate-600">
                    Click <strong className="text-slate-800 font-semibold">"Seed Store"</strong> to automatically provision a demo tenant (<code className="bg-white px-1.5 py-0.5 rounded border border-slate-200 font-mono text-slate-600 font-bold">store1</code>–<code className="bg-white px-1.5 py-0.5 rounded border border-slate-200 font-mono text-slate-600 font-bold">store5</code>), <strong>15 categories</strong>, <strong>30 products each (450 total)</strong>, hero slides, and footer policies. You can test or delete stores anytime.
                  </p>
                </div>
              </div>

              {isLoadingGlobal ? (
                <div className="py-16 flex justify-center">
                  <RefreshCw className="w-6 h-6 text-blue-600 animate-spin" />
                </div>
              ) : (
                <div className="space-y-4 pt-2">
                  {[
                    {
                      id: 'design-01',
                      subdomain: 'store1',
                      name: 'Design 01 (Classic)',
                      badge: 'Classic Multi-Category',
                      color: '#5022C3',
                      desc: 'Clean high-converting electronics store layout with hero carousel & featured collections.',
                      placeholder: 'http://store1.localhost:3000 or https://store1.masheco.com'
                    },
                    {
                      id: 'design-02',
                      subdomain: 'store2',
                      name: 'Design 02 (Minimal)',
                      badge: 'Clean & Minimalist',
                      color: '#3b82f6',
                      desc: 'Modern minimalist layout with cool blue accents and streamlined navigation.',
                      placeholder: 'http://store2.localhost:3000 or https://store2.masheco.com'
                    },
                    {
                      id: 'design-03',
                      subdomain: 'store3',
                      name: 'Design 03 (Brutalist)',
                      badge: 'Dark Tech / Cyber',
                      color: '#06b6d4',
                      desc: 'High-contrast dark-mode theme engineered for modern tech & gadget brands.',
                      placeholder: 'http://store3.localhost:3000 or https://store3.masheco.com'
                    },
                    {
                      id: 'design-04',
                      subdomain: 'store4',
                      name: 'Design 04 (Clean)',
                      badge: 'Modern Grid & Spec Focus',
                      color: '#111827',
                      desc: 'Crisp layout with enhanced product specifications and modern cards.',
                      placeholder: 'http://store4.localhost:3000 or https://store4.masheco.com'
                    },
                    {
                      id: 'design-05',
                      subdomain: 'store5',
                      name: 'Design 05 (Premium)',
                      badge: 'Luxury Boutique Electronics',
                      color: '#000000',
                      desc: 'Exclusive premium storefront aesthetics for flagship electronics and luxury gadgets.',
                      placeholder: 'http://store5.localhost:3000 or https://store5.masheco.com'
                    },
                    {
                      id: 'design-06',
                      subdomain: 'store6',
                      name: 'Design 06 (Boutique Elegance)',
                      badge: 'Luxury Fashion & Couture',
                      color: '#0b0f17',
                      desc: 'High-fashion boutique aesthetics with portrait cards, hero collection slider and clean luxury layout.',
                      placeholder: 'http://store6.localhost:3000 or https://store6.masheco.com'
                    },
                  ].map((themeItem) => (
                    <div 
                      key={themeItem.id} 
                      className="p-5 border border-slate-200/90 rounded-2xl bg-white hover:border-blue-300 shadow-sm transition-all flex flex-col xl:flex-row xl:items-center justify-between gap-4 group"
                    >
                      <div className="space-y-1.5 xl:w-4/12">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <span 
                            className="w-3.5 h-3.5 rounded-full border border-black/10 shadow-xs flex-shrink-0" 
                            style={{ backgroundColor: themeItem.color }}
                          />
                          <h3 className="font-bold text-slate-800 text-sm tracking-tight">{themeItem.name}</h3>
                          <span className="text-[10px] font-mono font-bold uppercase tracking-wider bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md">
                            {themeItem.id}
                          </span>
                          <span className="text-[10px] font-mono font-bold text-slate-700 bg-slate-50 border border-slate-200/70 px-2 py-0.5 rounded-md flex items-center gap-1">
                            <Store className="w-3 h-3" />
                            {themeItem.subdomain}
                          </span>
                          {demoStoresStatus[themeItem.id]?.isSeeded ? (
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              Live ({demoStoresStatus[themeItem.id]?.productsCount || 450} prods)
                            </span>
                          ) : (
                            <span className="text-[10px] font-medium text-slate-400 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-md flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                              Not Seeded
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500">{themeItem.desc}</p>
                      </div>

                      <div className="flex-1 flex flex-col sm:flex-row items-center gap-2.5">
                        <div className="relative w-full">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <LinkIcon className="w-4 h-4" />
                          </div>
                          <input 
                            type="url"
                            value={themePreviews[themeItem.id] || ''}
                            onChange={(e) => setThemePreviews({
                              ...themePreviews,
                              [themeItem.id]: e.target.value
                            })}
                            placeholder={themeItem.placeholder}
                            className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-slate-800"
                          />
                        </div>

                        {/* Seed Button for this theme */}
                        <button
                          type="button"
                          disabled={Boolean(seedingThemeId) || isSeedingAll || Boolean(deletingThemeId) || isDeletingAll}
                          onClick={() => handleSeedDemoStore(themeItem.id, themeItem.subdomain)}
                          className="flex-shrink-0 bg-slate-900 hover:bg-black text-white text-xs font-bold px-3.5 py-2.5 rounded-xl shadow-sm flex items-center gap-1.5 transition-all disabled:opacity-50 hover:scale-[1.02] active:scale-95 whitespace-nowrap"
                          title={`Auto-generate ${themeItem.name} with 15 categories, 450 products, banner & footer`}
                        >
                          {seedingThemeId === themeItem.id ? (
                            <RefreshCw className="w-3.5 h-3.5 animate-spin text-slate-400" />
                          ) : (
                            <Zap className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {seedingThemeId === themeItem.id ? 'Seeding...' : 'Seed Store'}
                          </span>
                        </button>

                        {/* Test Link Button */}
                        {themePreviews[themeItem.id] ? (
                          <a
                            href={themePreviews[themeItem.id]}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-shrink-0 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-slate-200 flex items-center gap-1.5 transition-colors whitespace-nowrap"
                            title="Open demo store in new tab"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Test Link</span>
                          </a>
                        ) : (
                          <button
                            type="button"
                            disabled
                            className="flex-shrink-0 bg-slate-100 text-slate-400 text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-slate-200 flex items-center gap-1.5 cursor-not-allowed opacity-60 whitespace-nowrap"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>No Link</span>
                          </button>
                        )}

                        {/* Delete Single Demo Store Button */}
                        <button
                          type="button"
                          disabled={Boolean(seedingThemeId) || isSeedingAll || Boolean(deletingThemeId) || isDeletingAll}
                          onClick={() => promptDeleteDemoStore(themeItem.id, themeItem.subdomain)}
                          className="flex-shrink-0 p-2.5 rounded-xl bg-slate-50 hover:bg-red-50 text-slate-400 hover:text-red-600 border border-slate-200 hover:border-red-200 transition-all disabled:opacity-40"
                          title={`Delete demo store ${themeItem.subdomain} and clear preview link`}
                        >
                          {deletingThemeId === themeItem.id ? (
                            <RefreshCw className="w-3.5 h-3.5 animate-spin text-red-600" />
                          ) : (
                            <Trash className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Bangladesh Client Showcase Demo Stores (10 Categories • 100 Products Each) */}
              <div className="pt-8 mt-6 border-t border-slate-200 space-y-5">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-200">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-800">
                        Bangladesh Client Showcase Demo Stores (10 Categories • 100 Products Each)
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        14 industry-specific Bangladesh e-commerce demos (Organic/Ghorer Bazar, Supermarket, Medicine, Electronics Parts/Circuit, Attar & Perfume, Mobile, Women/Men Fashion, Gadgets, Beauty, Home & Kids, Books & Gifts, Sports & Gym) ready for client presentations.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      disabled={isSeedingAllShowcase || Boolean(seedingShowcaseKey) || isDeletingAllShowcase || Boolean(deletingShowcaseKey)}
                      onClick={handleSeedAllShowcaseStores}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50 whitespace-nowrap cursor-pointer"
                    >
                      {isSeedingAllShowcase ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                      <span>
                        {isSeedingAllShowcase
                          ? `Seeding ${seedProgress?.scope === 'showcase_all' ? `${seedProgress.percent ?? 0}%` : '...'}`
                          : 'Seed All 14 Showcase Stores'}
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled={isSeedingAllShowcase || Boolean(seedingShowcaseKey) || isDeletingAllShowcase || Boolean(deletingShowcaseKey)}
                      onClick={promptDeleteAllShowcaseStores}
                      className="bg-white hover:bg-red-50 text-red-600 border border-slate-200 hover:border-red-200 text-xs font-bold px-3.5 py-2.5 rounded-lg flex items-center gap-1.5 transition-all disabled:opacity-50 whitespace-nowrap cursor-pointer"
                    >
                      {isDeletingAllShowcase ? <RefreshCw className="w-3.5 h-3.5 animate-spin text-red-600" /> : <Trash className="w-3.5 h-3.5 text-red-500" />}
                      <span>{isDeletingAllShowcase ? 'Clearing...' : 'Clear Showcase'}</span>
                    </button>
                  </div>
                </div>

                {seedProgress && (
                  <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                    <div className="flex items-center justify-between text-xs font-semibold text-emerald-900 mb-1.5">
                      <span>{seedProgress.stage || 'Seeding in progress...'}</span>
                      <span className="font-mono font-bold">{seedProgress.percent ?? 0}%</span>
                    </div>
                    <div className="w-full h-2 bg-emerald-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-600 transition-all duration-300"
                        style={{ width: `${Math.min(100, Math.max(0, seedProgress.percent ?? 0))}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4">
                  {(showcaseStores.length > 0
                    ? showcaseStores
                    : [
                        { presetKey: 'organic-bazar', subdomain: 'organicbazar', name: 'Ghorer Bazar Organic', nicheLabel: 'Organic & Ghorer Bazar', primaryColor: '#15803d', themeId: 'design-01', description: 'Pure Sundarban honey, cold-pressed mustard oil, A2 deshi ghee, dates, and chemical-free groceries.' },
                        { presetKey: 'bd-fashion', subdomain: 'deshifashion', name: 'Deshi Fashion House', nicheLabel: 'Fashion & Boutique BD', primaryColor: '#111827', themeId: 'design-06', description: 'Handcrafted Panjabi, Tangail & Jamdani Sarees, Three-Piece Kurtis, Modest Borkas & Footwear.' },
                        { presetKey: 'bd-gadgets', subdomain: 'bdgadgets', name: 'BD Gadgets Hub', nicheLabel: 'Gadgets & Accessories BD', primaryColor: '#0284c7', themeId: 'design-03', description: 'TWS earbuds, AMOLED smartwatches, fast GaN chargers, power banks & gaming gear.' },
                        { presetKey: 'bd-beauty', subdomain: 'glowbd', name: 'GlowBD Beauty & Care', nicheLabel: 'Beauty & Skincare BD', primaryColor: '#be185d', themeId: 'design-05', description: 'Authentic Korean & Japanese skincare, serums, sunscreens, haircare & bridal makeup.' },
                        { presetKey: 'bd-homekids', subdomain: 'ghorsajai', name: 'GhorSajai Home & Kids', nicheLabel: 'Home, Kitchen & Kids BD', primaryColor: '#0f766e', themeId: 'design-02', description: 'Kitchen appliances, cookware, cotton bedsheets, Islamic gifts & baby/kids essentials.' },
                        { presetKey: 'bd-perfume', subdomain: 'attarbd', name: 'Sunnah & Royal Perfumes', nicheLabel: 'Attar & Perfume BD', primaryColor: '#78350f', themeId: 'design-05', description: 'Authentic Arabian Oud attars, French-inspired EDPs, Kasturi musk, Bakhoor & gift boxes.' },
                        { presetKey: 'bd-mobile', subdomain: 'phonebazar', name: 'PhoneBazar BD', nicheLabel: 'Mobile & Smartphones BD', primaryColor: '#1d4ed8', themeId: 'design-04', description: 'Official iPhone, Samsung Galaxy, Xiaomi, Pixel, OnePlus & tablets across Bangladesh.' },
                        { presetKey: 'bd-women', subdomain: 'nariboutique', name: 'Nari Boutique BD', nicheLabel: 'Women’s Fashion BD', primaryColor: '#9d174d', themeId: 'design-06', description: 'Jamdani & Tangail Sarees, Lawn Three-Piece, Modest Borka, Handbags, Jewelry & Heels.' },
                        { presetKey: 'bd-men', subdomain: 'mardanabd', name: 'Mardana Men’s Wear', nicheLabel: 'Men’s Fashion BD', primaryColor: '#1e293b', themeId: 'design-03', description: 'Cotton Panjabi, Oxford Shirts, Denim & Chinos, Blazers, Leather Shoes & Watches.' },
                        { presetKey: 'bd-books-gifts', subdomain: 'boighorbd', name: 'Boighor & Gift Bazar', nicheLabel: 'Books, Stationery & Gifts BD', primaryColor: '#4338ca', themeId: 'design-01', description: 'Bangla & Islamic books, BCS guides, journals, art supplies & birthday gift hampers.' },
                        { presetKey: 'bd-supermarket', subdomain: 'superbazar', name: 'ShwapnoBazar Super Shop', nicheLabel: 'Supermarket & Grocery BD', primaryColor: '#0d9488', themeId: 'design-02', description: 'Monthly grocery, rice, cooking oil, dairy, snacks, frozen foods & household essentials.' },
                        { presetKey: 'bd-medicine', subdomain: 'shebapharma', name: 'Sheba Pharmacy BD', nicheLabel: 'Medicine & Pharmacy BD', primaryColor: '#0369a1', themeId: 'design-04', description: 'Authentic OTC medicines, vitamins, diabetic monitors, medical devices & baby care.' },
                        { presetKey: 'bd-robotics-parts', subdomain: 'circuitlab', name: 'CircuitLab BD', nicheLabel: 'Electronics Parts & Circuit BD', primaryColor: '#0f172a', themeId: 'design-03', description: 'Arduino, ESP32, Raspberry Pi, sensors, motor drivers, ICs, Li-Po & soldering tools.' },
                        { presetKey: 'bd-sports-fitness', subdomain: 'khelaghor', name: 'KhelaGhor Sports & Gym', nicheLabel: 'Sports & Fitness BD', primaryColor: '#c2410c', themeId: 'design-01', description: 'Cricket bats, footballs, turf boots, Yonex rackets, dumbbells & yoga gear.' },
                      ]
                  ).map((store) => (
                    <div
                      key={store.presetKey}
                      className="p-5 border border-slate-200/90 rounded-2xl bg-white hover:border-emerald-300 shadow-sm transition-all flex flex-col xl:flex-row xl:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5 xl:w-5/12">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-black/10 shrink-0"
                            style={{ backgroundColor: store.primaryColor || '#111827' }}
                          />
                          <h4 className="font-bold text-slate-800 text-sm tracking-tight">{store.name}</h4>
                          <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-md">
                            {store.nicheLabel}
                          </span>
                          <span className="text-[10px] font-mono font-bold text-slate-700 bg-slate-50 border border-slate-200/70 px-2 py-0.5 rounded-md flex items-center gap-1">
                            <Store className="w-3 h-3" />
                            {store.subdomain}
                          </span>
                          {store.isSeeded ? (
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              Live ({store.categoriesCount || 10} cats • {store.productsCount || 100} prods)
                            </span>
                          ) : (
                            <span className="text-[10px] font-medium text-slate-400 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-md">
                              Not Seeded
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500">{store.description}</p>
                        {store.isSeeded && (
                          <div className="flex items-center gap-3 pt-1 flex-wrap text-[11px] text-slate-500">
                            <span className="font-mono bg-slate-50 px-2 py-0.5 rounded border border-slate-200">
                              Demo Login: <strong className="text-slate-700">{store.demoEmail}</strong>
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                copyToClipboard(
                                  `Store URL: ${store.previewUrl}\nMerchant Login: ${store.demoEmail}\nPassword: ${demoPassword}`,
                                  'Demo credentials'
                                )
                              }
                              className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 font-semibold cursor-pointer"
                            >
                              <Copy className="w-3 h-3" />
                              <span>Copy Demo Info</span>
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 xl:justify-end">
                        {/* Theme Switcher for Client Presentation */}
                        <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5">
                          <Palette className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                          <select
                            value={store.themeId || 'design-01'}
                            disabled={!store.isSeeded || updatingShowcaseKey === store.presetKey}
                            onChange={(e) =>
                              handleUpdateShowcaseSettings(store.presetKey, store.subdomain, {
                                themeId: e.target.value,
                              })
                            }
                            className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none disabled:opacity-50 cursor-pointer"
                            title="Switch storefront theme for client demo"
                          >
                            <option value="design-01">Design 01 (Classic)</option>
                            <option value="design-02">Design 02 (Minimal)</option>
                            <option value="design-03">Design 03 (Brutalist)</option>
                            <option value="design-04">Design 04 (Clean)</option>
                            <option value="design-05">Design 05 (Premium)</option>
                            <option value="design-06">Design 06 (Boutique)</option>
                          </select>
                        </div>

                        {/* Online / Offline Toggle */}
                        {store.isSeeded && (
                          <button
                            type="button"
                            disabled={updatingShowcaseKey === store.presetKey}
                            onClick={() =>
                              handleUpdateShowcaseSettings(store.presetKey, store.subdomain, {
                                isOnline: !store.isOnline,
                              })
                            }
                            className={`text-xs font-bold px-3 py-2 rounded-xl border flex items-center gap-1.5 transition-all cursor-pointer ${
                              store.isOnline
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                            }`}
                            title="Toggle store online/offline status"
                          >
                            <Power className="w-3.5 h-3.5" />
                            <span>{store.isOnline ? 'Online' : 'Offline'}</span>
                          </button>
                        )}

                        {/* Seed / Re-seed 100 Products Button */}
                        <button
                          type="button"
                          disabled={Boolean(seedingShowcaseKey) || isSeedingAllShowcase || Boolean(deletingShowcaseKey) || isDeletingAllShowcase}
                          onClick={() => handleSeedShowcaseStore(store.presetKey, store.subdomain, store.themeId)}
                          className="bg-slate-900 hover:bg-black text-white text-xs font-bold px-3.5 py-2.5 rounded-xl shadow-sm flex items-center gap-1.5 transition-all disabled:opacity-50 whitespace-nowrap cursor-pointer"
                        >
                          {seedingShowcaseKey === store.presetKey ? (
                            <RefreshCw className="w-3.5 h-3.5 animate-spin text-slate-300" />
                          ) : (
                            <Zap className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {seedingShowcaseKey === store.presetKey
                              ? `Seeding ${seedProgress?.presetKey === store.presetKey ? `${seedProgress.percent ?? 0}%` : '...'}`
                              : store.isSeeded
                              ? 'Re-seed 100'
                              : 'Seed 100 Prods'}
                          </span>
                        </button>

                        {/* Open Live Store Button */}
                        {store.isSeeded && store.previewUrl ? (
                          <a
                            href={store.previewUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-slate-200 flex items-center gap-1.5 transition-colors whitespace-nowrap"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Open Demo</span>
                          </a>
                        ) : (
                          <button
                            type="button"
                            disabled
                            className="bg-slate-100 text-slate-400 text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-slate-200 flex items-center gap-1.5 cursor-not-allowed opacity-60 whitespace-nowrap"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Not Live</span>
                          </button>
                        )}

                        {/* Delete Showcase Store */}
                        {store.isSeeded && (
                          <button
                            type="button"
                            disabled={Boolean(seedingShowcaseKey) || isSeedingAllShowcase || Boolean(deletingShowcaseKey) || isDeletingAllShowcase}
                            onClick={() => promptDeleteShowcaseStore(store.presetKey, store.subdomain, store.name)}
                            className="p-2.5 rounded-xl bg-slate-50 hover:bg-red-50 text-slate-400 hover:text-red-600 border border-slate-200 hover:border-red-200 transition-all disabled:opacity-40 cursor-pointer"
                            title={`Delete ${store.name}`}
                          >
                            {deletingShowcaseKey === store.presetKey ? (
                              <RefreshCw className="w-3.5 h-3.5 animate-spin text-red-600" />
                            ) : (
                              <Trash className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'social' && (
            <div className="p-8 space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-lg font-semibold text-slate-800">Footer Social Media Links</h2>
                  <p className="text-slate-500 text-xs mt-1">
                    Configure your platform official social links. Links will dynamically render on the landing page footer only when filled and enabled.
                  </p>
                </div>
                <span className="text-xs bg-slate-100 text-slate-700 font-semibold px-3 py-1 rounded-full border border-slate-200">
                  Conditional Rendering Active
                </span>
              </div>

              <div className="grid grid-cols-1 gap-5">
                {[
                  { id: 'facebook', name: 'Facebook', placeholder: 'https://facebook.com/masheco' },
                  { id: 'instagram', name: 'Instagram', placeholder: 'https://instagram.com/masheco' },
                  { id: 'twitter', name: 'Twitter / X', placeholder: 'https://twitter.com/masheco' },
                  { id: 'linkedin', name: 'LinkedIn', placeholder: 'https://linkedin.com/company/masheco' },
                  { id: 'youtube', name: 'YouTube', placeholder: 'https://youtube.com/@masheco' },
                ].map((platform) => {
                  const current = formData.socialLinks?.[platform.id] || { url: '', isActive: true };
                  const isConfigured = Boolean(current.url && current.url.trim() !== '' && current.url !== '#');

                  return (
                    <div 
                      key={platform.id}
                      className="p-5 border border-slate-200/80 rounded-2xl bg-white shadow-2xs hover:border-slate-300 transition-all"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-3">
                        <div className="flex items-center gap-3">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-semibold text-xs border bg-slate-50 text-slate-700 border-slate-200">
                            <Share2 className="w-3.5 h-3.5 text-slate-500" />
                            {platform.name}
                          </span>
                          <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                            isConfigured && current.isActive
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : isConfigured && !current.isActive
                              ? 'bg-slate-100 text-slate-600 border border-slate-200'
                              : 'bg-slate-100 text-slate-500'
                          }`}>
                            {isConfigured && current.isActive ? 'Live in Footer' : isConfigured && !current.isActive ? 'Disabled' : 'Not Configured (Hidden)'}
                          </span>
                        </div>

                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            className="sr-only peer"
                            checked={current.isActive}
                            onChange={(e) => {
                              setFormData(prev => ({
                                ...prev,
                                socialLinks: {
                                  ...prev.socialLinks,
                                  [platform.id]: {
                                    ...current,
                                    isActive: e.target.checked,
                                  },
                                },
                              }));
                            }}
                          />
                          <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                          <span className="ml-2 text-xs font-medium text-slate-600">
                            {current.isActive ? 'Active' : 'Disabled'}
                          </span>
                        </label>
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-600">Profile / Page URL</label>
                        <input
                          type="url"
                          placeholder={platform.placeholder}
                          value={current.url}
                          onChange={(e) => {
                            setFormData(prev => ({
                              ...prev,
                              socialLinks: {
                                ...prev.socialLinks,
                                [platform.id]: {
                                  ...current,
                                  url: e.target.value,
                                },
                              },
                            }));
                          }}
                          className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/30 transition-all font-mono"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-start gap-3 text-xs text-slate-700 leading-relaxed">
                <Info className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                <div>
                  <strong>Conditional Rendering:</strong> If an input field is empty, or if the toggle switch is turned off, that specific social icon/link will automatically not be rendered on the landing page footer.
                </div>
              </div>
            </div>
          )}

          {activeTab === 'affiliate' && (
            <div className="p-8 space-y-8 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
                <div>
                  <h2 className="text-lg font-bold text-slate-800">
                    {affLang === 'bn' ? 'অ্যাফিলিয়েট প্রোগ্রাম গ্লোবাল কনফিগারেশন' : 'Affiliate Program Global Configuration'}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    {affLang === 'bn'
                      ? 'অ্যাফিলিয়েট রেজিস্ট্রেশন সীমা, ৩০% রেকারিং কমিশন, ৬ মাসের মেয়াদ এবং উইথড্রয়াল নিয়মাবলী নিয়ন্ত্রণ করুন।'
                      : 'Control affiliate registration limits, 30% recurring commission rules, 6-month duration, and withdrawal settings.'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
                    <button
                      type="button"
                      onClick={() => setAffLang('en')}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                        affLang === 'en' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      EN
                    </button>
                    <button
                      type="button"
                      onClick={() => setAffLang('bn')}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                        affLang === 'bn' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      বাংলা
                    </button>
                  </div>
                </div>
              </div>

              {/* Section A: Affiliate Program & Registration Control */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-slate-100 border border-slate-200 text-slate-600 flex items-center justify-center">
                    <Users className="w-3.5 h-3.5" />
                  </span>
                  {affLang === 'bn' ? 'প্রোগ্রাম স্ট্যাটাস ও রেজিস্ট্রেশন নিয়ন্ত্রণ' : 'Program Status & Registration Control'}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 border border-slate-200 rounded-xl bg-slate-50/60 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        {affLang === 'bn' ? 'অ্যাফিলিয়েট প্রোগ্রাম সক্রিয়' : 'Affiliate Program Enabled'}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {affLang === 'bn' ? 'সম্পূর্ণ অ্যাফিলিয়েট সিস্টেম চালু বা বন্ধ করুন' : 'Master toggle for the entire Affiliate Partner system'}
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={formData.affiliateSettings?.programEnabled !== false}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          affiliateSettings: { ...prev.affiliateSettings, programEnabled: e.target.checked },
                        }))
                      }
                      className="w-5 h-5 accent-blue-600 rounded cursor-pointer"
                    />
                  </div>

                  <div className="p-4 border border-slate-200 rounded-xl bg-slate-50/60 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        {affLang === 'bn' ? 'নতুন অ্যাফিলিয়েট রেজিস্ট্রেশন অনুমোদন' : 'Allow New Affiliate Registration'}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {affLang === 'bn' ? 'বন্ধ করলে নতুন কেউ রেজিস্ট্রেশন করতে পারবে না' : 'Disable to pause new Affiliate Partner signups'}
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={formData.affiliateSettings?.allowAffiliateRegistration !== false}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          affiliateSettings: {
                            ...prev.affiliateSettings,
                            allowAffiliateRegistration: e.target.checked,
                          },
                        }))
                      }
                      className="w-5 h-5 accent-blue-600 rounded cursor-pointer"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {affLang === 'bn' ? 'সর্বোচ্চ অ্যাফিলিয়েট সীমা (Max Affiliates)' : 'Max Affiliate Partners Limit'}
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={formData.affiliateSettings?.maxAffiliates ?? 500}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          affiliateSettings: {
                            ...prev.affiliateSettings,
                            maxAffiliates: Number(e.target.value),
                          },
                        }))
                      }
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                      {affLang === 'bn' ? 'সীমা পূর্ণ হলে রেজিস্ট্রেশন অটোমেটিক বন্ধ হবে' : 'Signups auto-close when cap is reached'}
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {affLang === 'bn' ? 'অ্যাকাউন্ট অনুমোদন মোড' : 'Registration Approval Mode'}
                    </label>
                    <select
                      value={formData.affiliateSettings?.approvalMode || 'auto'}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          affiliateSettings: {
                            ...prev.affiliateSettings,
                            approvalMode: e.target.value,
                          },
                        }))
                      }
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                    >
                      <option value="auto">{affLang === 'bn' ? 'অটো অ্যাপ্রুভ (Auto)' : 'Auto Approve'}</option>
                      <option value="manual">{affLang === 'bn' ? 'ম্যানুয়াল অ্যাপ্রুভ (Manual)' : 'Manual Admin Approval'}</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {affLang === 'bn' ? 'রেফারেল কোড প্রিফিক্স' : 'Referral Code Prefix'}
                    </label>
                    <input
                      type="text"
                      value={formData.affiliateSettings?.referralCodePrefix || 'MASH'}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          affiliateSettings: {
                            ...prev.affiliateSettings,
                            referralCodePrefix: e.target.value.toUpperCase(),
                          },
                        }))
                      }
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono uppercase"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {affLang === 'bn' ? 'মার্চেন্ট বোনাস ট্রায়াল (দিন)' : 'Extra Trial Days for Merchant'}
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="60"
                      value={formData.affiliateSettings?.extraTrialDaysForReferredMerchant ?? 10}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          affiliateSettings: {
                            ...prev.affiliateSettings,
                            extraTrialDaysForReferredMerchant: Number(e.target.value),
                          },
                        }))
                      }
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Section B: Commission Rules */}
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-slate-100 border border-slate-200 text-slate-600 flex items-center justify-center">
                    <Activity className="w-3.5 h-3.5" />
                  </span>
                  {affLang === 'bn' ? 'কমিশন সেটিংস (ডিফল্ট ৩০% — ৬ মাস)' : 'Commission Settings (Default 30% for 6 Months)'}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {affLang === 'bn' ? 'ডিফল্ট কমিশন রেট (%)' : 'Default Commission Rate (%)'}
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.5"
                      value={formData.affiliateSettings?.defaultCommissionRate ?? 30}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          affiliateSettings: {
                            ...prev.affiliateSettings,
                            defaultCommissionRate: Number(e.target.value),
                          },
                        }))
                      }
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {affLang === 'bn' ? 'কমিশনের মেয়াদ (মাস)' : 'Commission Duration (Months)'}
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="60"
                      value={formData.affiliateSettings?.commissionDurationMonths ?? 6}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          affiliateSettings: {
                            ...prev.affiliateSettings,
                            commissionDurationMonths: Number(e.target.value),
                          },
                        }))
                      }
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {affLang === 'bn' ? 'কমিশনের ধরন' : 'Commission Type'}
                    </label>
                    <select
                      value={formData.affiliateSettings?.commissionType || 'recurring'}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          affiliateSettings: {
                            ...prev.affiliateSettings,
                            commissionType: e.target.value,
                          },
                        }))
                      }
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                    >
                      <option value="recurring">{affLang === 'bn' ? 'রেকারিং (Recurring)' : 'Recurring'}</option>
                      <option value="one_time">{affLang === 'bn' ? 'এককালীন (One-Time)' : 'One-Time (First Payment Only)'}</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {affLang === 'bn' ? 'কমিশন অ্যাপ্রুভাল মোড' : 'Commission Approval Mode'}
                    </label>
                    <select
                      value={formData.affiliateSettings?.commissionApprovalMode || 'auto'}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          affiliateSettings: {
                            ...prev.affiliateSettings,
                            commissionApprovalMode: e.target.value,
                          },
                        }))
                      }
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                    >
                      <option value="auto">{affLang === 'bn' ? 'অটো (সরাসরি ব্যালেন্সে যোগ)' : 'Auto (Credit Available Balance)'}</option>
                      <option value="manual">{affLang === 'bn' ? 'ম্যানুয়াল (পেন্ডিং ব্যালেন্স)' : 'Manual (Credit Pending First)'}</option>
                    </select>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700">
                  <strong>{affLang === 'bn' ? 'কমিশন হিসাবের ভিত্তি:' : 'Commission Calculation Basis:'}</strong>{' '}
                  {affLang === 'bn'
                    ? 'মার্চেন্ট ডিসকাউন্টের পর প্রকৃতপক্ষে যত টাকা পেমেন্ট করবেন (Actual Paid Amount), তার ওপর কমিশন হিসাব হবে। যেমন: ৳৪৯৯ × ৩০% = ৳১৪৯.৭০; ডিসকাউন্টের পর ৳৩৯৯ × ৩০% = ৳১১৯.৭০।'
                    : 'Always calculated on the Actual Amount Paid by the referred merchant after any discounts (e.g., ৳499 × 30% = ৳149.70; discounted ৳399 × 30% = ৳119.70). Existing referrals retain their snapshot configuration.'}
                </div>
              </div>

              {/* Section C: Withdrawal Rules */}
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-slate-100 border border-slate-200 text-slate-600 flex items-center justify-center">
                    <Wallet className="w-3.5 h-3.5" />
                  </span>
                  {affLang === 'bn' ? 'উইথড্রয়াল সেটিংস (ন্যূনতম ৳১০০)' : 'Withdrawal Settings (Minimum ৳100)'}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 border border-slate-200 rounded-xl bg-slate-50/60 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        {affLang === 'bn' ? 'উইথড্রয়াল চালু' : 'Withdrawals Enabled'}
                      </p>
                      <p className="text-xs text-slate-500">
                        {affLang === 'bn' ? 'অ্যাফিলিয়েটদের টাকা তোলার অনুরোধ করার অনুমতি দিন' : 'Allow affiliates to submit payout requests'}
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={formData.affiliateSettings?.withdrawalsEnabled !== false}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          affiliateSettings: {
                            ...prev.affiliateSettings,
                            withdrawalsEnabled: e.target.checked,
                          },
                        }))
                      }
                      className="w-5 h-5 accent-blue-600 rounded cursor-pointer"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {affLang === 'bn' ? 'ন্যূনতম উইথড্রয়াল (৳)' : 'Minimum Withdrawal Amount (৳)'}
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={formData.affiliateSettings?.minimumWithdrawalAmount ?? 100}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          affiliateSettings: {
                            ...prev.affiliateSettings,
                            minimumWithdrawalAmount: Number(e.target.value),
                          },
                        }))
                      }
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {affLang === 'bn' ? 'সর্বোচ্চ উইথড্রয়াল (৳)' : 'Maximum Withdrawal Amount (৳)'}
                    </label>
                    <input
                      type="number"
                      min="100"
                      value={formData.affiliateSettings?.maximumWithdrawalAmount ?? 50000}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          affiliateSettings: {
                            ...prev.affiliateSettings,
                            maximumWithdrawalAmount: Number(e.target.value),
                          },
                        }))
                      }
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">
                    {affLang === 'bn' ? 'সমর্থিত পেমেন্ট মাধ্যম' : 'Supported Withdrawal Payment Methods'}
                  </label>
                  <div className="flex flex-wrap gap-3">
                    {['bKash', 'Nagad', 'Rocket', 'Bank'].map((method) => {
                      const list = formData.affiliateSettings?.supportedMethods || ['bKash', 'Nagad', 'Rocket', 'Bank'];
                      const checked = list.includes(method);
                      return (
                        <label
                          key={method}
                          className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                            checked
                              ? 'bg-white border-slate-300 text-slate-900'
                              : 'bg-slate-50 border-slate-200 text-slate-500'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              const next = e.target.checked
                                ? [...list, method]
                                : list.filter((m) => m !== method);
                              setFormData((prev) => ({
                                ...prev,
                                affiliateSettings: {
                                  ...prev.affiliateSettings,
                                  supportedMethods: next,
                                },
                              }));
                            }}
                            className="accent-blue-600"
                          />
                          {method}
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Section D: Terms & Notification Toggles */}
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-slate-100 border border-slate-200 text-slate-600 flex items-center justify-center">
                    <Shield className="w-3.5 h-3.5" />
                  </span>
                  {affLang === 'bn' ? 'শর্তাবলী এবং রিয়েল-টাইম নোটিফিকেশন' : 'Terms & Real-Time Notifications'}
                </h3>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {affLang === 'bn' ? 'অ্যাফিলিয়েট শর্তাবলী ও নীতিমালা' : 'Program Terms & Conditions Summary'}
                  </label>
                  <textarea
                    rows={3}
                    value={formData.affiliateSettings?.termsAndConditions || ''}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        affiliateSettings: {
                          ...prev.affiliateSettings,
                          termsAndConditions: e.target.value,
                        },
                      }))
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'videos' && (
            <div className="p-4 sm:p-6 lg:p-8 space-y-6 animate-fade-in">
              {/* Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-5">
                <div>
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 flex items-center justify-center">
                      <Video className="w-4 h-4" />
                    </div>
                    <h2 className="text-lg font-bold text-slate-800">
                      Merchant Dashboard Demonstration Videos
                    </h2>
                  </div>
                  <p className="text-slate-500 text-xs mt-1 max-w-2xl">
                    Configure YouTube demonstration and tutorial videos for each merchant sidebar page.
                    When a valid YouTube link is provided and active, a floating video player button will conditionally appear at the bottom-right corner of that merchant page.
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs bg-slate-100 text-slate-700 font-semibold px-3 py-1 rounded-full border border-slate-200">
                    Conditional Rendering Active
                  </span>
                  <button
                    type="button"
                    onClick={() => setNewCustomVideoModal(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Custom Page
                  </button>
                </div>
              </div>

              {/* Master Platform Switch Card */}
              <div className="rounded-xl bg-white p-5 text-slate-900 border border-slate-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <h3 className="font-bold text-sm tracking-wide text-slate-800">
                      Master Switch: Enable Demonstration Videos Platform-wide
                    </h3>
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                      formData.demoVideosMasterEnabled
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}>
                      {formData.demoVideosMasterEnabled ? 'Global System Active' : 'Master Switch Off'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 max-w-xl">
                    Toggle to immediately show or hide all demonstration videos across all merchant hub pages. If disabled, no floating video button will be rendered for any merchant.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={formData.demoVideosMasterEnabled}
                    onChange={(e) => {
                      setFormData(prev => ({
                        ...prev,
                        demoVideosMasterEnabled: e.target.checked,
                      }));
                    }}
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              {/* Stats Overview */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                {(() => {
                  const videos = formData.demoVideos || [];
                  const total = videos.length;
                  const liveCount = videos.filter(v => formData.demoVideosMasterEnabled && v.isActive && extractYouTubeId(v.youtubeUrl)).length;
                  const disabledCount = videos.filter(v => (!v.isActive || !formData.demoVideosMasterEnabled) && extractYouTubeId(v.youtubeUrl)).length;
                  const emptyCount = videos.filter(v => !extractYouTubeId(v.youtubeUrl)).length;

                  return [
                    { label: 'Total Pages', count: total },
                    { label: 'Live in Merchant Hub', count: liveCount },
                    { label: 'Disabled by Admin', count: disabledCount },
                    { label: 'Needs YouTube Link', count: emptyCount },
                  ].map((stat, idx) => (
                    <div key={idx} className="p-3.5 rounded-xl border border-slate-200 bg-white flex flex-col">
                      <span className="text-[11px] font-semibold text-slate-500">{stat.label}</span>
                      <span className="text-xl font-bold text-slate-900 tracking-tight mt-0.5">{stat.count}</span>
                    </div>
                  ));
                })()}
              </div>

              {/* Search & Filter Toolbar */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                  {['all', 'Main', 'Shop & Growth', 'Settings'].map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setVideoSectionFilter(sec)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                        videoSectionFilter === sec
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {sec === 'all' ? 'All Sections' : sec}
                    </button>
                  ))}
                </div>

                <div className="relative w-full sm:w-72">
                  <input
                    type="text"
                    placeholder="Search page or route (e.g. products)..."
                    value={videoSearchQuery}
                    onChange={(e) => setVideoSearchQuery(e.target.value)}
                    className="w-full pl-3.5 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/30 transition-all"
                  />
                  {videoSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setVideoSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Video Items List */}
              <div className="space-y-4">
                {(() => {
                  const videos = formData.demoVideos || [];
                  const filtered = videos.filter((item) => {
                    const matchesSection = videoSectionFilter === 'all' || item.section === videoSectionFilter;
                    const matchesQuery = !videoSearchQuery || 
                      item.pageName.toLowerCase().includes(videoSearchQuery.toLowerCase()) ||
                      item.path.toLowerCase().includes(videoSearchQuery.toLowerCase()) ||
                      (item.title && item.title.toLowerCase().includes(videoSearchQuery.toLowerCase()));
                    return matchesSection && matchesQuery;
                  });

                  if (filtered.length === 0) {
                    return (
                      <div className="text-center py-12 border border-dashed border-slate-200 rounded-2xl p-6">
                        <Video className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                        <p className="text-sm font-semibold text-slate-700">No pages found matching filter</p>
                        <p className="text-xs text-slate-400 mt-1">Try clearing your search query or section filter</p>
                      </div>
                    );
                  }

                  return filtered.map((item) => {
                    const actualIndex = (formData.demoVideos || []).findIndex(v => v.pageId === item.pageId || v.path === item.path);
                    const ytId = extractYouTubeId(item.youtubeUrl);
                    const isConfigured = Boolean(ytId);
                    const isLive = Boolean(formData.demoVideosMasterEnabled && item.isActive && isConfigured);

                    return (
                      <div
                        key={item.pageId || item.path}
                        className="p-4 sm:p-5 border border-slate-200 rounded-2xl bg-white transition-all shadow-2xs hover:border-slate-300"
                      >
                        {/* Top Row: Page Info, Status Badge & Toggle */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                          <div className="flex items-center gap-2.5 flex-wrap">
                            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider px-2 py-0.5 bg-slate-100 rounded-md border border-slate-200">
                              {item.section || 'Main'}
                            </span>
                            <h3 className="font-bold text-slate-800 text-sm">
                              {item.pageName}
                            </h3>
                            <code className="text-[11px] font-mono font-bold text-slate-700 bg-slate-50 border border-slate-200/70 px-2 py-0.5 rounded-md">
                              {item.path}
                            </code>
                            <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-semibold border ${
                              isLive
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : isConfigured && !item.isActive
                                ? 'bg-slate-100 text-slate-600 border-slate-200'
                                : 'bg-slate-100 text-slate-500 border-slate-200'
                            }`}>
                              {isLive
                                ? 'Live in Merchant Hub'
                                : isConfigured && !item.isActive
                                ? 'Disabled by Admin'
                                : 'No Video Link (Hidden)'}
                            </span>
                          </div>

                          <div className="flex items-center gap-3 self-end sm:self-auto">
                            <label className="relative inline-flex items-center cursor-pointer">
                              <input
                                type="checkbox"
                                className="sr-only peer"
                                checked={item.isActive}
                                onChange={(e) => {
                                  const updated = [...(formData.demoVideos || [])];
                                  if (actualIndex !== -1) {
                                    updated[actualIndex] = {
                                      ...updated[actualIndex],
                                      isActive: e.target.checked,
                                    };
                                    setFormData(prev => ({ ...prev, demoVideos: updated }));
                                  }
                                }}
                              />
                              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                              <span className="ml-2 text-xs font-semibold text-slate-700">
                                {item.isActive ? 'Active' : 'Disabled'}
                              </span>
                            </label>

                            {/* Delete custom page if not in default */}
                            {!DEFAULT_DEMO_VIDEOS.some(d => d.pageId === item.pageId) && (
                              <button
                                type="button"
                                title="Delete Custom Page Route"
                                onClick={() => {
                                  const updated = (formData.demoVideos || []).filter(v => v.pageId !== item.pageId);
                                  setFormData(prev => ({ ...prev, demoVideos: updated }));
                                  toast.info(`Removed ${item.pageName}`);
                                }}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 border border-slate-200 transition-colors"
                              >
                                <Trash className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Inputs Grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
                          {/* YouTube URL input */}
                          <div className="lg:col-span-6 space-y-1">
                            <label className="text-xs font-semibold text-slate-700 flex items-center justify-between">
                              <span className="flex items-center gap-1.5">
                                <span className="w-3.5 h-3.5 rounded-full bg-red-600 text-white flex items-center justify-center text-[9px] font-black">▶</span>
                                YouTube Demonstration Link
                              </span>
                              {ytId && (
                                <span className="text-[10px] font-mono text-emerald-600 font-bold">
                                  ID: {ytId}
                                </span>
                              )}
                            </label>
                            <div className="relative">
                              <input
                                type="url"
                                placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                                value={item.youtubeUrl || ''}
                                onChange={(e) => {
                                  const updated = [...(formData.demoVideos || [])];
                                  if (actualIndex !== -1) {
                                    updated[actualIndex] = {
                                      ...updated[actualIndex],
                                      youtubeUrl: e.target.value,
                                    };
                                    setFormData(prev => ({ ...prev, demoVideos: updated }));
                                  }
                                }}
                                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/30 transition-all"
                              />
                              {item.youtubeUrl && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const updated = [...(formData.demoVideos || [])];
                                    if (actualIndex !== -1) {
                                      updated[actualIndex] = {
                                        ...updated[actualIndex],
                                        youtubeUrl: '',
                                      };
                                      setFormData(prev => ({ ...prev, demoVideos: updated }));
                                    }
                                  }}
                                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
                                  title="Clear link"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Custom Video Title input */}
                          <div className="lg:col-span-4 space-y-1">
                            <label className="text-xs font-semibold text-slate-700">
                              Custom Modal Title (Optional)
                            </label>
                            <input
                              type="text"
                              placeholder={`e.g. How to use ${item.pageName}`}
                              value={item.title || ''}
                              onChange={(e) => {
                                const updated = [...(formData.demoVideos || [])];
                                if (actualIndex !== -1) {
                                  updated[actualIndex] = {
                                    ...updated[actualIndex],
                                    title: e.target.value,
                                  };
                                  setFormData(prev => ({ ...prev, demoVideos: updated }));
                                }
                              }}
                              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/30 transition-all"
                            />
                          </div>

                          {/* Action Buttons & Thumbnail */}
                          <div className="lg:col-span-2 flex items-center gap-2 pt-5">
                            {isConfigured ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => setPreviewingVideo(item)}
                                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer"
                                  title="Preview Demonstration Video"
                                >
                                  <Play className="w-3.5 h-3.5 fill-current" />
                                  <span>Preview</span>
                                </button>
                                <a
                                  href={`https://www.youtube.com/watch?v=${ytId}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl border border-slate-200 transition-colors"
                                  title="Open in YouTube"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              </>
                            ) : (
                              <button
                                type="button"
                                disabled
                                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-100 text-slate-400 rounded-xl text-xs font-semibold border border-slate-200 cursor-not-allowed opacity-70"
                              >
                                <Play className="w-3.5 h-3.5" />
                                <span>No Link</span>
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Thumbnail Bar if link configured */}
                        {isConfigured && ytId && (
                          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                            <div className="flex items-center gap-2.5">
                              <img
                                src={`https://img.youtube.com/vi/${ytId}/hqdefault.jpg`}
                                alt={item.pageName}
                                className="w-14 h-9 object-cover rounded-md border border-slate-200 shadow-2xs"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                }}
                              />
                              <div>
                                <span className="font-semibold text-slate-700 block text-[11px]">
                                  {item.title || `${item.pageName} Tutorial Video`}
                                </span>
                                <span className="text-[10px] text-slate-400 font-mono">
                                  https://youtu.be/{ytId}
                                </span>
                              </div>
                            </div>
                            <span className="text-[11px] text-emerald-600 font-medium">
                              Ready for Merchant Hub
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  });
                })()}
              </div>

              {/* Bottom Info & Save Callout */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-700">
                <div className="flex items-start gap-2.5">
                  <Info className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                  <div>
                    <strong>Conditional Rendering Principle:</strong> If a page has no YouTube link or is toggled to Inactive, no button or script will render on that merchant dashboard page. Only active links will show a corner video demonstration button.
                  </div>
                </div>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={handleSave}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all flex items-center gap-2 shrink-0 cursor-pointer disabled:opacity-50"
                >
                  {isSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>Save Video Settings</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'resource' && <ResourceSettingsTab />}
          {activeTab === 'fcm' && <FcmSettingsTab />}
        </div>
      </div>

      {/* Add / Edit Payment Account Modal */}
      {showAddAccountModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40  p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-scale-up">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
                <Wallet className="w-5 h-5 text-blue-600" />
                {editingAccount ? 'Edit Platform Account' : 'Add Platform Account'}
              </h3>
              <button onClick={() => setShowAddAccountModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddOrUpdateAccount} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Provider</label>
                  <select
                    value={accountForm.provider}
                    onChange={(e) => setAccountForm({ ...accountForm, provider: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="bKash">bKash</option>
                    <option value="Nagad">Nagad</option>
                    <option value="Rocket">Rocket</option>
                    <option value="Upay">Upay</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="EPS (Easy Payment System)">EPS (Easy Payment System)</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Account Type</label>
                  <select
                    value={accountForm.type}
                    onChange={(e) => setAccountForm({ ...accountForm, type: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Merchant">Merchant</option>
                    <option value="Personal">Personal</option>
                    <option value="Agent">Agent</option>
                    <option value="Bank Account">Bank Account</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Account Number / IBAN *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 01700000000 or Account No"
                  value={accountForm.accountNumber}
                  onChange={(e) => setAccountForm({ ...accountForm, accountNumber: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Account Title / Name</label>
                <input
                  type="text"
                  placeholder="e.g. MASH ECO Platform Ltd"
                  value={accountForm.accountName || ''}
                  onChange={(e) => setAccountForm({ ...accountForm, accountName: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {(accountForm.provider === 'Bank Transfer' || accountForm.provider === 'EPS (Easy Payment System)') && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Bank Name</label>
                    <input
                      type="text"
                      placeholder="e.g. BRAC Bank PLC"
                      value={accountForm.bankName || ''}
                      onChange={(e) => setAccountForm({ ...accountForm, bankName: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Branch Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Gulshan Branch"
                      value={accountForm.branchName || ''}
                      onChange={(e) => setAccountForm({ ...accountForm, branchName: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Merchant Instructions</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Send Money/Payment to this number and submit TrxID"
                  value={accountForm.instructions || ''}
                  onChange={(e) => setAccountForm({ ...accountForm, instructions: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={accountForm.isActive}
                    onChange={(e) => setAccountForm({ ...accountForm, isActive: e.target.checked })}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4"
                  />
                  Active & Visible to Merchants
                </label>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddAccountModal(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors"
                  >
                    {editingAccount ? 'Update' : 'Add'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Platform Tracking Setup Documentation Modal */}
      {trackingDocModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setTrackingDocModal(null)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-3xl w-full max-h-[88vh] flex flex-col overflow-hidden animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Platform Tracking Setup &amp; Credentials Guide</h3>
                  <p className="text-xs text-slate-500">Step-by-step instructions to find &amp; configure Meta Pixel, CAPI, GA4, and GTM for MASH ECO.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setTrackingDocModal(null)}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Topic Filter Pills */}
            <div className="px-6 py-3 border-b border-slate-100 flex items-center gap-2 flex-wrap bg-white">
              {[
                { id: 'all', label: 'Complete Guide' },
                { id: 'meta_overview', label: 'Meta Pixel + CAPI Flow' },
                { id: 'pixel_id', label: 'Meta Pixel ID' },
                { id: 'capi_token', label: 'CAPI Access Token' },
                { id: 'test_event_code', label: 'Test Event Code' },
                { id: 'graph_version', label: 'Graph API Version' },
                { id: 'ga4', label: 'Google Analytics 4' },
                { id: 'gtm', label: 'Google Tag Manager' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTrackingDocModal(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    trackingDocModal === tab.id
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Documentation Content */}
            <div className="p-6 overflow-y-auto space-y-5 text-xs text-slate-700 leading-relaxed">
              {(trackingDocModal === 'all' || trackingDocModal === 'meta_overview') && (
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                  <h4 className="text-sm font-bold text-slate-900">1. Meta Pixel + Conversions API (CAPI) Setup Checklist</h4>
                  <ol className="list-decimal list-inside space-y-1.5 text-slate-700">
                    <li>Open <a href="https://business.facebook.com/events_manager2" target="_blank" rel="noreferrer" className="text-blue-600 underline font-semibold inline-flex items-center gap-1">Meta Events Manager <ExternalLink className="w-3 h-3" /></a> and select your MASH ECO Business Portfolio.</li>
                    <li>Select your Dataset / Pixel for MASH ECO (or create a Web Dataset under <strong>Connect Data Sources &rarr; Web</strong>).</li>
                    <li>Copy the numeric <strong>Dataset / Pixel ID</strong> into <strong>Meta Pixel ID</strong> and turn on the browser Pixel toggle.</li>
                    <li>Generate a <strong>Conversions API Access Token</strong> (Dataset Settings tab), paste it into <strong>CAPI Access Token</strong>, and turn on <strong>Server-Side CAPI</strong>.</li>
                    <li>Click <strong>Save Changes</strong> (top right), optionally paste a <strong>Test Event Code</strong>, and click <strong>Test CAPI Connection</strong> to verify events arrive in Meta Events Manager.</li>
                    <li>Once verified, <strong>clear the Test Event Code</strong> and click <strong>Save Changes</strong> so production events count as live conversions.</li>
                  </ol>
                </div>
              )}

              {(trackingDocModal === 'all' || trackingDocModal === 'pixel_id') && (
                <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
                  <h4 className="text-sm font-bold text-slate-900">Where to Find Meta Pixel ID (Dataset ID)</h4>
                  <ol className="list-decimal list-inside space-y-1">
                    <li>Go to <a href="https://business.facebook.com/events_manager2" target="_blank" rel="noreferrer" className="text-blue-600 underline font-semibold inline-flex items-center gap-1">Meta Events Manager <ExternalLink className="w-3 h-3" /></a> &rarr; left menu <strong>Data Sources</strong>.</li>
                    <li>Click your MASH ECO Web Pixel / Dataset.</li>
                    <li>Click the <strong>Settings</strong> tab at the top.</li>
                    <li>Look under <strong>Dataset ID</strong> (previously Pixel ID) — it is a 15–16 digit numeric ID (e.g., <code className="px-1.5 py-0.5 bg-slate-100 rounded font-mono">2265980240655799</code>). Click it to copy.</li>
                  </ol>
                </div>
              )}

              {(trackingDocModal === 'all' || trackingDocModal === 'capi_token') && (
                <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
                  <h4 className="text-sm font-bold text-slate-900">How to Generate a Meta CAPI Access Token</h4>
                  <ol className="list-decimal list-inside space-y-1">
                    <li>In <a href="https://business.facebook.com/events_manager2" target="_blank" rel="noreferrer" className="text-blue-600 underline font-semibold inline-flex items-center gap-1">Meta Events Manager <ExternalLink className="w-3 h-3" /></a>, select your Dataset &rarr; click the <strong>Settings</strong> tab.</li>
                    <li>Scroll down to the <strong>Conversions API</strong> section &rarr; <strong>Set up direct integration</strong>.</li>
                    <li>Click the blue <strong>Generate access token</strong> button (requires Business Manager Admin access).</li>
                    <li>Copy the long token immediately (starts with <code className="px-1.5 py-0.5 bg-slate-100 rounded font-mono">EAA...</code>) and paste it into <strong>CAPI Access Token</strong> here, then click <strong>Save Changes</strong>.</li>
                  </ol>
                  <p className="text-[11px] text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-2 mt-2">
                    <strong>Security Note:</strong> Your token is encrypted at rest using <strong>AES-256-GCM</strong> and is never exposed back to the browser. You can paste a new token anytime to rotate it.
                  </p>
                </div>
              )}

              {(trackingDocModal === 'all' || trackingDocModal === 'test_event_code') && (
                <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
                  <h4 className="text-sm font-bold text-slate-900">Where to Find Test Event Code (For Testing Only)</h4>
                  <ol className="list-decimal list-inside space-y-1">
                    <li>In Meta Events Manager, select your Pixel/Dataset &rarr; click the <strong>Test Events</strong> tab (next to Overview / Settings).</li>
                    <li>Expand <strong>Confirm your server&apos;s events are set up correctly</strong>.</li>
                    <li>Copy the code shown (format: <code className="px-1.5 py-0.5 bg-slate-100 rounded font-mono">TEST12345</code>).</li>
                    <li>Paste it into <strong>Test Event Code</strong>, click <strong>Save Changes</strong>, keep the Meta <em>Test Events</em> tab open, and click <strong>Test CAPI Connection</strong>.</li>
                  </ol>
                  <p className="text-[11px] text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-2 mt-2">
                    <strong>Important:</strong> Clear the Test Event Code and save once testing passes! Leaving a test code filled prevents Meta from treating live server events as production conversions.
                  </p>
                </div>
              )}

              {(trackingDocModal === 'all' || trackingDocModal === 'graph_version') && (
                <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
                  <h4 className="text-sm font-bold text-slate-900">Which Meta Graph API Version to Select?</h4>
                  <p>
                    Leave this on the recommended default (<code className="px-1.5 py-0.5 bg-slate-100 rounded font-mono">v21.0</code> or <code className="px-1.5 py-0.5 bg-slate-100 rounded font-mono">v22.0</code>). All supported versions here work seamlessly with Meta Conversions API. Upgrade only if Meta Business Suite notifies you of an older version deprecation.
                  </p>
                </div>
              )}

              {(trackingDocModal === 'all' || trackingDocModal === 'ga4') && (
                <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
                  <h4 className="text-sm font-bold text-slate-900">How to Find Google Analytics 4 (GA4) Measurement ID</h4>
                  <ol className="list-decimal list-inside space-y-1">
                    <li>Open <a href="https://analytics.google.com/" target="_blank" rel="noreferrer" className="text-blue-600 underline font-semibold inline-flex items-center gap-1">Google Analytics <ExternalLink className="w-3 h-3" /></a> &rarr; click <strong>Admin</strong> (gear icon, bottom-left).</li>
                    <li>Under <em>Data collection and modification</em>, click <strong>Data streams</strong> &rarr; select your Web stream (MASH ECO domain).</li>
                    <li>Copy the <strong>Measurement ID</strong> (format: <code className="px-1.5 py-0.5 bg-slate-100 rounded font-mono">G-XXXXXXXXXX</code>), paste it above, toggle GA4 On, and click <strong>Save Changes</strong>.</li>
                  </ol>
                </div>
              )}

              {(trackingDocModal === 'all' || trackingDocModal === 'gtm') && (
                <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
                  <h4 className="text-sm font-bold text-slate-900">How to Find Google Tag Manager (GTM) Container ID</h4>
                  <ol className="list-decimal list-inside space-y-1">
                    <li>Open <a href="https://tagmanager.google.com/" target="_blank" rel="noreferrer" className="text-blue-600 underline font-semibold inline-flex items-center gap-1">Google Tag Manager <ExternalLink className="w-3 h-3" /></a> and select your Web container for MASH ECO.</li>
                    <li>Copy the Container ID shown in the top bar (format: <code className="px-1.5 py-0.5 bg-slate-100 rounded font-mono">GTM-XXXXXXX</code>).</li>
                    <li>Make sure you click <strong>Submit &rarr; Publish</strong> inside GTM so your tags go live, then paste the ID above and click <strong>Save Changes</strong>.</li>
                  </ol>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Note: If you already enable Meta Pixel above, avoid firing a duplicate Pixel tag inside GTM to prevent double-counting.
                  </p>
                </div>
              )}
            </div>

            <div className="px-6 py-3 border-t border-slate-100 bg-slate-50 flex justify-end">
              <button
                type="button"
                onClick={() => setTrackingDocModal(null)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition-colors"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Demonstration Video Preview Modal */}
      {previewingVideo && (
        <div
          className="fixed inset-0 z-50 bg-black/80  flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setPreviewingVideo(null)}
        >
          <div
            className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between bg-slate-900/90 text-white">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-red-600 flex items-center justify-center text-white text-xs font-black">
                  ▶
                </div>
                <div>
                  <h3 className="text-sm font-bold truncate">
                    {previewingVideo.title || `${previewingVideo.pageName} - Demonstration Video`}
                  </h3>
                  <span className="text-[11px] text-slate-400 font-mono">
                    {previewingVideo.path}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewingVideo(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative aspect-video w-full bg-black">
              {extractYouTubeId(previewingVideo.youtubeUrl) ? (
                <iframe
                  src={`https://www.youtube.com/embed/${extractYouTubeId(previewingVideo.youtubeUrl)}?autoplay=1&rel=0`}
                  title={previewingVideo.title || previewingVideo.pageName}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">
                  Invalid YouTube URL
                </div>
              )}
            </div>

            <div className="px-5 py-3 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <span>This is how the demonstration video will appear in Merchant Hub.</span>
              <button
                type="button"
                onClick={() => setPreviewingVideo(null)}
                className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-semibold transition-colors"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Custom Page Route Modal */}
      {newCustomVideoModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50  flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setNewCustomVideoModal(false)}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
                <Video className="w-5 h-5 text-red-600" />
                Add Custom Page Tutorial
              </h3>
              <button
                type="button"
                onClick={() => setNewCustomVideoModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!customVideoForm.pageName.trim() || !customVideoForm.path.trim()) {
                  toast.error('Page Name and Path are required');
                  return;
                }
                const cleanPath = customVideoForm.path.startsWith('/')
                  ? customVideoForm.path.trim()
                  : `/${customVideoForm.path.trim()}`;
                const newId = `custom_${Date.now()}`;
                const newVideo = {
                  pageId: newId,
                  pageName: customVideoForm.pageName.trim(),
                  path: cleanPath,
                  section: customVideoForm.section || 'Main',
                  youtubeUrl: customVideoForm.youtubeUrl.trim(),
                  title: customVideoForm.title.trim(),
                  description: customVideoForm.description.trim(),
                  isActive: customVideoForm.isActive,
                };
                setFormData(prev => ({
                  ...prev,
                  demoVideos: [...(prev.demoVideos || []), newVideo],
                }));
                setNewCustomVideoModal(false);
                setCustomVideoForm({
                  pageName: '',
                  path: '',
                  section: 'Main',
                  youtubeUrl: '',
                  title: '',
                  description: '',
                  isActive: true,
                });
                toast.success('Custom page tutorial added! Click Save Changes to publish.');
              }}
              className="p-6 space-y-4 text-xs"
            >
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Page Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bulk Importer"
                  value={customVideoForm.pageName}
                  onChange={(e) => setCustomVideoForm({ ...customVideoForm, pageName: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-500/30 outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Route Path *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. /dashboard/bulk-importer"
                  value={customVideoForm.path}
                  onChange={(e) => setCustomVideoForm({ ...customVideoForm, path: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-mono focus:ring-2 focus:ring-blue-500/30 outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Section</label>
                <select
                  value={customVideoForm.section}
                  onChange={(e) => setCustomVideoForm({ ...customVideoForm, section: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-500/30 outline-none"
                >
                  <option value="Main">Main</option>
                  <option value="Shop & Growth">Shop & Growth</option>
                  <option value="Settings">Settings</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">YouTube URL</label>
                <input
                  type="url"
                  placeholder="https://www.youtube.com/watch?v=..."
                  value={customVideoForm.youtubeUrl}
                  onChange={(e) => setCustomVideoForm({ ...customVideoForm, youtubeUrl: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-mono focus:ring-2 focus:ring-blue-500/30 outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Custom Modal Title</label>
                <input
                  type="text"
                  placeholder="e.g. How to use Bulk Importer"
                  value={customVideoForm.title}
                  onChange={(e) => setCustomVideoForm({ ...customVideoForm, title: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-500/30 outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setNewCustomVideoModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs"
                >
                  Add Page
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() => !confirmModal.isLoading && setConfirmModal(prev => ({ ...prev, isOpen: false }))}
        onConfirm={confirmModal.onConfirm}
        title={confirmModal.title}
        message={confirmModal.message}
        details={confirmModal.details}
        confirmText={confirmModal.confirmText}
        cancelText={confirmModal.cancelText}
        variant={confirmModal.variant}
        isLoading={confirmModal.isLoading}
      />
    </div>
  );
}
