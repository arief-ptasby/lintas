import { NavItem } from './nav-item.model';
import { PERMISSIONS } from '../constants/permissions.constant';

export const MAIN_NAV: NavItem[] = [
  {
    text: 'Dashboard',
    group: true,
    children: [
      {
        text: 'Dashboard',
        link: '/dashboard',
        icon: 'anticon-dashboard',
        permission: PERMISSIONS.DASHBOARD.READ,
      },
    ],
  },
  {
    text: 'Pemeriksaan',
    group: true,
    children: [
      {
        text: 'Tire Visual Check',
        link: '/tire-visual-check',
        icon: 'anticon-safety-certificate',
        permission: PERMISSIONS.TIRE_VISUAL_CHECK.READ,
      },
    ],
  },
  {
    text: 'Transaksi',
    group: true,
    children: [
      {
        text: 'Lepas Pasang Ban',
        link: '/mutasi',
        icon: 'anticon-swap',
        permission: PERMISSIONS.MUTASI.READ,
      },
      {
        text: 'Putaway Gudang',
        link: '/warehouse-putaway',
        icon: 'anticon-inbox',
        permission: PERMISSIONS.WAREHOUSE_PUTAWAY.READ,
      },
      {
        text: 'Rotasi Ban',
        link: '/rotasi',
        icon: 'anticon-retweet',
        permission: PERMISSIONS.ROTASI.READ,
      },
      {
        text: 'Vulkanisir',
        link: '/vulkanisir',
        icon: 'anticon-tool',
        permission: PERMISSIONS.VULKANISIR.READ,
      },
      {
        text: 'Alih Supply MT',
        link: '/alih-supply',
        icon: 'anticon-export',
        permission: PERMISSIONS.ALIH_SUPPLY.READ,
      },
    ],
  },
  {
    text: 'Laporan',
    group: true,
    children: [
      {
        text: 'Berita Acara',
        link: '/berita-acara',
        icon: 'anticon-file-protect',
        permission: PERMISSIONS.BERITA_ACARA.READ,
      },
    ],
  },
  {
    text: 'Master Data',
    group: true,
    children: [
      {
        text: 'Armada',
        link: '/vehicles',
        icon: 'anticon-car',
        permission: PERMISSIONS.VEHICLES.READ,
      },
      {
        text: 'Dokumen Kendaraan',
        link: '/vehicle-documents',
        icon: 'anticon-file-text',
        permission: PERMISSIONS.VEHICLE_DOCUMENTS.READ,
      },
      {
        text: 'Data Ban',
        link: '/inventory-ban',
        icon: 'anticon-database',
        permission: PERMISSIONS.INVENTORY_BANS.READ,
      },
    ],
  },
  {
    text: 'Pengaturan',
    group: true,
    children: [
      {
        text: 'Regional',
        link: '/regionals',
        icon: 'anticon-global',
        permission: PERMISSIONS.REGIONALS.READ,
      },
      {
        text: 'Terminal',
        link: '/terminals',
        icon: 'anticon-environment',
        permission: PERMISSIONS.TERMINALS.READ,
      },
      {
        text: 'Perusahaan',
        link: '/companies',
        icon: 'anticon-bank',
        permission: PERMISSIONS.COMPANIES.READ,
      },
      {
        text: 'Tipe Axle',
        link: '/axles',
        icon: 'anticon-deployment-unit',
        permission: PERMISSIONS.AXLES.READ,
      },
      {
        text: 'Gudang',
        link: '/warehouses',
        icon: 'anticon-home',
        permission: PERMISSIONS.WAREHOUSES.READ,
      },
      {
        text: 'Checklist DI',
        link: '/di-checklist',
        icon: 'anticon-check-square',
        permission: PERMISSIONS.DI_CHECKLIST_ITEMS.READ,
      },
      {
        text: 'Checklist Ban',
        link: '/tire-checklist',
        icon: 'anticon-check-circle',
        permission: PERMISSIONS.TIRE_CHECKLIST_ITEMS.READ,
      },
      {
        text: 'Ukuran Ban',
        link: '/tire-sizes',
        icon: 'anticon-radius-setting',
        permission: PERMISSIONS.TIRE_SIZES.READ,
      },
      {
        text: 'Users',
        link: '/users',
        icon: 'anticon-user',
        permission: PERMISSIONS.USER_MANAGEMENT.USERS.READ,
      },
      {
        text: 'Roles & Permissions',
        link: '/roles',
        icon: 'anticon-safety-certificate',
        permission: PERMISSIONS.USER_MANAGEMENT.ROLES.READ,
      },
    ],
  },
];
