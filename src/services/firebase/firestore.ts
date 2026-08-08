import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  getDocs,
  query,
  where,
  deleteDoc,
  onSnapshot
} from 'firebase/firestore';
import { db } from './config';
import { UserProfile, Shop, MaintenanceTicket, Product, Invoice, ShopRequest, Warranty, Offer, Staff, AppNotification, ProductOrder } from '../../types';

// USERS COLLECTION: users/{uid}
export const USERS_COLLECTION = 'users';

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  try {
    const userDocRef = doc(db, USERS_COLLECTION, uid);
    const snap = await getDoc(userDocRef);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }
    return null;
  } catch (error) {
    console.error('Error fetching user profile from Firestore:', error);
    return null;
  }
}

export async function setUserProfile(profile: UserProfile): Promise<void> {
  const userDocRef = doc(db, USERS_COLLECTION, profile.uid);
  // User requested document structure: uid, name, email, role, createdAt + profile details
  const userData = {
    uid: profile.uid,
    name: profile.displayName || '',
    displayName: profile.displayName || '',
    email: profile.email,
    role: profile.role || 'customer',
    createdAt: profile.createdAt || new Date().toISOString(),
    phoneNumber: profile.phoneNumber || '',
    photoURL: profile.photoURL || '',
    shopId: profile.shopId || '',
    status: profile.status || 'active',
    updatedAt: new Date().toISOString()
  };
  console.log(`[Firestore] Writing document to '${USERS_COLLECTION}/${profile.uid}':`, userData);
  try {
    await setDoc(userDocRef, userData, { merge: true });
    console.log(`[Firestore Success] Document created/updated in '${USERS_COLLECTION}/${profile.uid}'`);
  } catch (error: any) {
    console.error(`[Firestore Error] Failed to write document in '${USERS_COLLECTION}/${profile.uid}':`, error);
    throw error;
  }
}

export async function updateUserProfile(uid: string, updates: Partial<UserProfile>): Promise<void> {
  try {
    const userDocRef = doc(db, USERS_COLLECTION, uid);
    const updateData: Record<string, any> = { ...updates, updatedAt: new Date().toISOString() };
    if (updates.displayName) {
      updateData.name = updates.displayName;
    }
    await updateDoc(userDocRef, updateData);
  } catch (error) {
    console.warn('Error updating user profile in Firestore:', error);
  }
}

export async function deleteUserFromFirestore(uid: string): Promise<void> {
  try {
    const userDocRef = doc(db, USERS_COLLECTION, uid);
    await deleteDoc(userDocRef);
    console.log(`[Firestore Success] Deleted user '${uid}' from Firestore`);
  } catch (error) {
    console.warn('Error deleting user from Firestore:', error);
  }
}

export async function getAllUsersFromFirestore(): Promise<UserProfile[]> {
  try {
    const snap = await getDocs(collection(db, USERS_COLLECTION));
    return snap.docs.map(d => d.data() as UserProfile);
  } catch (error) {
    console.error('Error fetching all users from Firestore:', error);
    return [];
  }
}

export async function deleteAllNonOwnerUsersFromFirestore(): Promise<void> {
  try {
    const snap = await getDocs(collection(db, USERS_COLLECTION));
    for (const d of snap.docs) {
      const data = d.data() as UserProfile;
      const cleanEmail = (data.email || '').toLowerCase().trim();
      if (cleanEmail !== 'brhmyrwhy39@gmail.com' && data.role !== 'admin') {
        await deleteDoc(doc(db, USERS_COLLECTION, d.id));
      }
    }
  } catch (error) {
    console.warn('Error purging non-owner users from Firestore:', error);
  }
}

// SHOPS COLLECTION: shops/{shopId}
export const SHOPS_COLLECTION = 'shops';

export async function getAllShopsFromFirestore(): Promise<Shop[]> {
  try {
    const snap = await getDocs(collection(db, SHOPS_COLLECTION));
    return snap.docs.map(d => d.data() as Shop);
  } catch (error) {
    console.error('Error fetching shops from Firestore:', error);
    return [];
  }
}

export async function setShopInFirestore(shop: Shop): Promise<void> {
  try {
    const ref = doc(db, SHOPS_COLLECTION, shop.id);
    await setDoc(ref, shop, { merge: true });
  } catch (error) {
    console.warn('Error saving shop to Firestore:', error);
  }
}

export async function deleteShopFromFirestore(shopId: string): Promise<void> {
  try {
    const ref = doc(db, SHOPS_COLLECTION, shopId);
    await deleteDoc(ref);
    console.log(`[Firestore Success] Deleted shop '${shopId}' from Firestore`);
  } catch (error) {
    console.warn('Error deleting shop from Firestore:', error);
  }
}

export async function deleteAllShopsFromFirestore(): Promise<void> {
  try {
    const snap = await getDocs(collection(db, SHOPS_COLLECTION));
    const deletePromises = snap.docs.map((d) => deleteDoc(d.ref));
    await Promise.all(deletePromises);
    console.log(`[Firestore Success] Deleted all ${snap.docs.length} shops from Firestore`);
  } catch (error) {
    console.warn('Error deleting all shops from Firestore:', error);
  }
}

// SHOP REQUESTS COLLECTION: shopRequests/{requestId}
export const SHOP_REQUESTS_COLLECTION = 'shopRequests';

export async function getAllShopRequestsFromFirestore(): Promise<ShopRequest[]> {
  try {
    const snap = await getDocs(collection(db, SHOP_REQUESTS_COLLECTION));
    return snap.docs.map(d => d.data() as ShopRequest);
  } catch (error) {
    console.error('Error fetching shop requests from Firestore:', error);
    return [];
  }
}

export async function setShopRequestInFirestore(req: ShopRequest): Promise<void> {
  try {
    const ref = doc(db, SHOP_REQUESTS_COLLECTION, req.id);
    await setDoc(ref, req, { merge: true });
    console.log(`[Firestore Success] Created/Updated shopRequest '${req.id}' in Firestore`);
  } catch (error) {
    console.error('Error saving shop request to Firestore:', error);
  }
}

export async function updateShopRequestInFirestore(id: string, updates: Partial<ShopRequest>): Promise<void> {
  try {
    const ref = doc(db, SHOP_REQUESTS_COLLECTION, id);
    await updateDoc(ref, { ...updates, updatedAt: new Date().toISOString() });
    console.log(`[Firestore Success] Updated shopRequest '${id}' in Firestore`);
  } catch (error) {
    console.warn('Error updating shop request in Firestore:', error);
  }
}

export function subscribeToShopRequestsFromFirestore(callback: (requests: ShopRequest[]) => void) {
  try {
    return onSnapshot(collection(db, SHOP_REQUESTS_COLLECTION), (snap) => {
      const list = snap.docs.map((d) => d.data() as ShopRequest);
      callback(list);
    }, (error) => {
      console.warn('Firestore shopRequests subscription error:', error);
    });
  } catch (err) {
    console.warn('Error setting up shopRequests listener:', err);
    return () => {};
  }
}

export function subscribeToShopsFromFirestore(callback: (shops: Shop[]) => void) {
  try {
    return onSnapshot(collection(db, SHOPS_COLLECTION), (snap) => {
      const list = snap.docs.map((d) => d.data() as Shop);
      callback(list);
    }, (error) => {
      console.warn('Firestore shops subscription error:', error);
    });
  } catch (err) {
    console.warn('Error setting up shops listener:', err);
    return () => {};
  }
}

export function subscribeToUsersFromFirestore(callback: (users: UserProfile[]) => void) {
  try {
    return onSnapshot(collection(db, USERS_COLLECTION), (snap) => {
      const list = snap.docs.map((d) => d.data() as UserProfile);
      callback(list);
    }, (error) => {
      console.warn('Firestore users subscription error:', error);
    });
  } catch (err) {
    console.warn('Error setting up users listener:', err);
    return () => {};
  }
}

// TICKETS COLLECTION: tickets/{ticketId}
export const TICKETS_COLLECTION = 'tickets';

export async function getAllTicketsFromFirestore(): Promise<MaintenanceTicket[]> {
  try {
    const snap = await getDocs(collection(db, TICKETS_COLLECTION));
    return snap.docs.map(d => d.data() as MaintenanceTicket);
  } catch (error) {
    console.error('Error fetching tickets from Firestore:', error);
    return [];
  }
}

export async function setTicketInFirestore(ticket: MaintenanceTicket): Promise<void> {
  try {
    const ref = doc(db, TICKETS_COLLECTION, ticket.id);
    await setDoc(ref, ticket, { merge: true });
  } catch (error) {
    console.error('Error saving ticket to Firestore:', error);
    throw error;
  }
}

export async function deleteTicketFromFirestore(ticketId: string): Promise<void> {
  try {
    const ref = doc(db, TICKETS_COLLECTION, ticketId);
    await deleteDoc(ref);
  } catch (error) {
    console.warn('Error deleting ticket from Firestore:', error);
  }
}

export function subscribeToTicketsFromFirestore(callback: (tickets: MaintenanceTicket[]) => void) {
  try {
    return onSnapshot(collection(db, TICKETS_COLLECTION), (snap) => {
      const list = snap.docs.map((d) => d.data() as MaintenanceTicket);
      callback(list);
    }, (error) => {
      console.warn('Firestore tickets subscription error:', error);
    });
  } catch (err) {
    console.warn('Error setting up tickets listener:', err);
    return () => {};
  }
}

// PRODUCTS COLLECTION: products/{productId}
export const PRODUCTS_COLLECTION = 'products';

export async function getAllProductsFromFirestore(): Promise<Product[]> {
  try {
    const snap = await getDocs(collection(db, PRODUCTS_COLLECTION));
    return snap.docs.map(d => d.data() as Product);
  } catch (error) {
    console.error('Error fetching products from Firestore:', error);
    return [];
  }
}

export async function setProductInFirestore(product: Product): Promise<void> {
  try {
    const ref = doc(db, PRODUCTS_COLLECTION, product.id);
    await setDoc(ref, product, { merge: true });
  } catch (error) {
    console.error('Error saving product to Firestore:', error);
    throw error;
  }
}

export async function deleteProductFromFirestore(productId: string): Promise<void> {
  try {
    const ref = doc(db, PRODUCTS_COLLECTION, productId);
    await deleteDoc(ref);
  } catch (error) {
    console.warn('Error deleting product from Firestore:', error);
  }
}

export async function deleteAllProductsFromFirestore(): Promise<void> {
  try {
    const snap = await getDocs(collection(db, PRODUCTS_COLLECTION));
    const deletePromises = snap.docs.map((d) => deleteDoc(d.ref));
    await Promise.all(deletePromises);
  } catch (error) {
    console.warn('Error deleting all products from Firestore:', error);
  }
}

export function subscribeToProductsFromFirestore(callback: (products: Product[]) => void) {
  try {
    return onSnapshot(collection(db, PRODUCTS_COLLECTION), (snap) => {
      const list = snap.docs.map((d) => d.data() as Product);
      callback(list);
    }, (error) => {
      console.warn('Firestore products subscription error:', error);
    });
  } catch (err) {
    console.warn('Error setting up products listener:', err);
    return () => {};
  }
}

// ORDERS COLLECTION: product_orders/{orderId}
export const ORDERS_COLLECTION = 'product_orders';

export async function getAllOrdersFromFirestore(): Promise<ProductOrder[]> {
  try {
    const snap = await getDocs(collection(db, ORDERS_COLLECTION));
    return snap.docs.map(d => d.data() as ProductOrder);
  } catch (error) {
    console.error('Error fetching orders from Firestore:', error);
    return [];
  }
}

export async function setOrderInFirestore(order: ProductOrder): Promise<void> {
  try {
    const ref = doc(db, ORDERS_COLLECTION, order.id);
    await setDoc(ref, order, { merge: true });
  } catch (error) {
    console.error('Error saving order to Firestore:', error);
    throw error;
  }
}

export function subscribeToOrdersFromFirestore(callback: (orders: ProductOrder[]) => void) {
  try {
    return onSnapshot(collection(db, ORDERS_COLLECTION), (snap) => {
      const list = snap.docs.map((d) => d.data() as ProductOrder);
      callback(list);
    }, (error) => {
      console.warn('Firestore orders subscription error:', error);
    });
  } catch (err) {
    console.warn('Error setting up orders listener:', err);
    return () => {};
  }
}

// NOTIFICATIONS COLLECTION: notifications/{notificationId}
export const NOTIFICATIONS_COLLECTION = 'notifications';

export async function getAllNotificationsFromFirestore(): Promise<AppNotification[]> {
  try {
    const snap = await getDocs(collection(db, NOTIFICATIONS_COLLECTION));
    return snap.docs.map(d => d.data() as AppNotification);
  } catch (error) {
    console.error('Error fetching notifications from Firestore:', error);
    return [];
  }
}

export async function setNotificationInFirestore(notif: AppNotification): Promise<void> {
  try {
    const ref = doc(db, NOTIFICATIONS_COLLECTION, notif.id);
    await setDoc(ref, notif, { merge: true });
  } catch (error) {
    console.error('Error saving notification to Firestore:', error);
  }
}

export async function deleteNotificationFromFirestore(notifId: string): Promise<void> {
  try {
    const ref = doc(db, NOTIFICATIONS_COLLECTION, notifId);
    await deleteDoc(ref);
  } catch (error) {
    console.warn('Error deleting notification from Firestore:', error);
  }
}

export function subscribeToNotificationsFromFirestore(callback: (notifications: AppNotification[]) => void) {
  try {
    return onSnapshot(collection(db, NOTIFICATIONS_COLLECTION), (snap) => {
      const list = snap.docs.map((d) => d.data() as AppNotification);
      callback(list);
    }, (error) => {
      console.warn('Firestore notifications subscription error:', error);
    });
  } catch (err) {
    console.warn('Error setting up notifications listener:', err);
    return () => {};
  }
}

// INVOICES COLLECTION: invoices/{invoiceId}
export const INVOICES_COLLECTION = 'invoices';

export async function getAllInvoicesFromFirestore(): Promise<Invoice[]> {
  try {
    const snap = await getDocs(collection(db, INVOICES_COLLECTION));
    return snap.docs.map(d => d.data() as Invoice);
  } catch (error) {
    console.error('Error fetching invoices from Firestore:', error);
    return [];
  }
}

export async function setInvoiceInFirestore(invoice: Invoice): Promise<void> {
  try {
    const ref = doc(db, INVOICES_COLLECTION, invoice.id);
    await setDoc(ref, invoice, { merge: true });
  } catch (error) {
    console.error('Error saving invoice to Firestore:', error);
    throw error;
  }
}

export async function deleteInvoiceFromFirestore(invoiceId: string): Promise<void> {
  try {
    const ref = doc(db, INVOICES_COLLECTION, invoiceId);
    await deleteDoc(ref);
  } catch (error) {
    console.warn('Error deleting invoice from Firestore:', error);
  }
}

export function subscribeToInvoicesFromFirestore(callback: (invoices: Invoice[]) => void) {
  try {
    return onSnapshot(collection(db, INVOICES_COLLECTION), (snap) => {
      const list = snap.docs.map((d) => d.data() as Invoice);
      callback(list);
    }, (error) => {
      console.warn('Firestore invoices subscription error:', error);
    });
  } catch (err) {
    console.warn('Error setting up invoices listener:', err);
    return () => {};
  }
}

export async function deleteAllInvoicesFromFirestore(): Promise<void> {
  try {
    const snap = await getDocs(collection(db, INVOICES_COLLECTION));
    const deletePromises = snap.docs.map((d) => deleteDoc(d.ref));
    await Promise.all(deletePromises);
    console.log(`[Firestore Success] Deleted all ${snap.docs.length} invoices from Firestore`);
  } catch (error) {
    console.warn('Error deleting all invoices from Firestore:', error);
  }
}

export async function deleteAllTicketsFromFirestore(): Promise<void> {
  try {
    const snap = await getDocs(collection(db, TICKETS_COLLECTION));
    const deletePromises = snap.docs.map((d) => deleteDoc(d.ref));
    await Promise.all(deletePromises);
    console.log(`[Firestore Success] Deleted all ${snap.docs.length} tickets from Firestore`);
  } catch (error) {
    console.warn('Error deleting all tickets from Firestore:', error);
  }
}

export async function deleteAllNotificationsFromFirestore(): Promise<void> {
  try {
    const snap = await getDocs(collection(db, NOTIFICATIONS_COLLECTION));
    const deletePromises = snap.docs.map((d) => deleteDoc(d.ref));
    await Promise.all(deletePromises);
  } catch (error) {
    console.warn('Error deleting all notifications from Firestore:', error);
  }
}

