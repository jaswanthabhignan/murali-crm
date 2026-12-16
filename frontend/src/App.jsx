import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from './api/client';
import Layout from './components/Layout';
import LeadDrawer from './components/LeadDrawer';
import {
  ChallanModal,
  EditProductModal,
  NewCustomerModal,
  NewLeadModal,
  NewTicketModal,
} from './components/Modals';
import DashboardPage from './pages/DashboardPage';
import LeadsPage from './pages/LeadsPage';
import CustomersPage from './pages/CustomersPage';
import OrdersPage from './pages/OrdersPage';
import ServicePage from './pages/ServicePage';
import CatalogPage from './pages/CatalogPage';
import StoresPage from './pages/StoresPage';

export default function App() {
  const [activeView, setActiveView] = useState('dashboard');
  const [selectedStore, setSelectedStore] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [apiOnline, setApiOnline] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(true);

  const [stores, setStores] = useState([]);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [leads, setLeads] = useState([]);
  const [orders, setOrders] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [dashboard, setDashboard] = useState(null);

  const [selectedLeadId, setSelectedLeadId] = useState(null);
  const [newLeadOpen, setNewLeadOpen] = useState(false);
  const [newLeadDefaultProduct, setNewLeadDefaultProduct] = useState(null);
  const [newCustomerOpen, setNewCustomerOpen] = useState(false);
  const [newTicketOpen, setNewTicketOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [challanOrder, setChallanOrder] = useState(null);
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const refreshAll = useCallback(async () => {
    try {
      const [
        storesData,
        productsData,
        customersData,
        leadsData,
        ordersData,
        ticketsData,
        dashData,
      ] = await Promise.all([
        api.getStores(),
        api.getProducts({ q: searchQuery }),
        api.getCustomers(selectedStore, searchQuery),
        api.getLeads(selectedStore, 'all', searchQuery),
        api.getOrders(selectedStore, 'all'),
        api.getTickets(selectedStore, 'all'),
        api.getDashboard(selectedStore),
      ]);

      setStores(storesData);
      setProducts(productsData);
      setCustomers(customersData);
      setLeads(leadsData);
      setOrders(ordersData);
      setTickets(ticketsData);
      setDashboard(dashData);
      setApiOnline(true);
      setErrorMsg('');
    } catch (err) {
      setApiOnline(false);
      setErrorMsg(
        err.message ||
          'Unable to reach Python FastAPI backend (/api). Start PostgreSQL and FastAPI server.'
      );
    } finally {
      setLoading(false);
    }
  }, [selectedStore, searchQuery]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const selectedLead = useMemo(
    () => leads.find((l) => l.id === selectedLeadId) || null,
    [leads, selectedLeadId]
  );

  const counts = useMemo(
    () => ({
      activeLeads: leads.filter((l) => l.stage !== 'won' && l.stage !== 'lost').length,
      pendingInstalls: orders.filter((o) => o.installation_status !== 'Installed').length,
      openTickets: tickets.filter((t) => t.status !== 'resolved').length,
    }),
    [leads, orders, tickets]
  );

  async function handleUpdateLead(id, payload) {
    await api.updateLead(id, payload);
    await refreshAll();
  }

  async function handleStageChange(leadId, nextStage) {
    await api.updateLead(leadId, { stage: nextStage });
    addToast('Lead stage updated');
    await refreshAll();
  }

  async function handleAddLeadActivity(leadId, payload) {
    await api.addLeadActivity(leadId, payload);
    addToast('Activity logged');
    await refreshAll();
  }

  async function handleConvertLead(leadId, payload) {
    const order = await api.convertLeadToOrder(leadId, payload);
    addToast(`Confirmed order ${order.order_number} created!`);
    await refreshAll();
  }

  async function handleDeleteLead(leadId) {
    await api.deleteLead(leadId);
    setSelectedLeadId(null);
    addToast('Lead deleted');
    await refreshAll();
  }

  async function handleCreateLead(payload) {
    const created = await api.createLead(payload);
    addToast(`Created lead ${created.lead_code}`);
    await refreshAll();
    setSelectedLeadId(created.id);
  }

  async function handleCreateCustomer(payload) {
    await api.createCustomer(payload);
    addToast('Customer saved');
    await refreshAll();
  }

  async function handleUpdateOrder(orderId, payload) {
    await api.updateOrder(orderId, payload);
    addToast('Order & installation status updated');
    await refreshAll();
  }

  async function handleCreateTicket(payload) {
    const created = await api.createTicket(payload);
    addToast(`Service ticket ${created.ticket_number} created`);
    await refreshAll();
  }

  async function handleUpdateTicket(ticketId, payload) {
    await api.updateTicket(ticketId, payload);
    addToast('Service ticket updated');
    await refreshAll();
  }

  async function handleSaveProduct(productId, payload) {
    await api.updateProduct(productId, payload);
    addToast('Storefront product pricing & stock updated');
    await refreshAll();
  }

  async function handleResetDemo() {
    await api.resetDemo();
    setSelectedLeadId(null);
    addToast('PostgreSQL database re-seeded with default Murali Electronics data');
    await refreshAll();
  }

  function openNewLeadModal(product = null) {
    setNewLeadDefaultProduct(product);
    setNewLeadOpen(true);
  }

  function handleNavigate(view) {
    setActiveView(view);
    setMobileNavOpen(false);
  }

  return (
    <Layout
      stores={stores}
      selectedStore={selectedStore}
      onSelectStore={setSelectedStore}
      activeView={activeView}
      onNavigate={handleNavigate}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      counts={counts}
      apiOnline={apiOnline}
      onOpenNewLead={openNewLeadModal}
      onOpenNewTicket={() => setNewTicketOpen(true)}
      onResetDemo={handleResetDemo}
      mobileNavOpen={mobileNavOpen}
      onToggleMobileNav={() => setMobileNavOpen((v) => !v)}
    >
      {errorMsg && (
        <div className="alert-banner">
          <div>
            <strong>Backend Connection Notice:</strong> {errorMsg}
          </div>
          <button className="btn btn-outline btn-xs" onClick={refreshAll}>
            Retry Connection
          </button>
        </div>
      )}

      {loading && !dashboard ? (
        <div className="empty-state">Connecting to Murali Electronics PostgreSQL CRM...</div>
      ) : (
        <>
          {activeView === 'dashboard' && (
            <DashboardPage
              dashboard={dashboard}
              leads={leads}
              orders={orders}
              selectedStore={selectedStore}
              stores={stores}
              onNavigate={handleNavigate}
              onSelectLead={(lead) => setSelectedLeadId(lead.id)}
              onOpenNewLead={openNewLeadModal}
            />
          )}

          {activeView === 'leads' && (
            <LeadsPage
              leads={leads}
              onSelectLead={(lead) => setSelectedLeadId(lead.id)}
              onStageChange={handleStageChange}
              onOpenNewLead={openNewLeadModal}
            />
          )}

          {activeView === 'customers' && (
            <CustomersPage
              customers={customers}
              stores={stores}
              onOpenNewCustomer={() => setNewCustomerOpen(true)}
            />
          )}

          {activeView === 'orders' && (
            <OrdersPage
              orders={orders}
              onUpdateOrder={handleUpdateOrder}
              onOpenChallan={(ord) => setChallanOrder(ord)}
            />
          )}

          {activeView === 'service' && (
            <ServicePage
              tickets={tickets}
              onUpdateTicket={handleUpdateTicket}
              onOpenNewTicket={() => setNewTicketOpen(true)}
            />
          )}

          {activeView === 'catalog' && (
            <CatalogPage
              products={products}
              selectedStore={selectedStore}
              onCreateLeadFromProduct={(prod) => openNewLeadModal(prod)}
              onEditProduct={(prod) => setEditingProduct(prod)}
            />
          )}

          {activeView === 'stores' && (
            <StoresPage
              stores={stores}
              dashboard={dashboard}
              onSelectStoreScope={(storeId) => {
                setSelectedStore(storeId);
                setActiveView('dashboard');
              }}
            />
          )}
        </>
      )}

      <LeadDrawer
        lead={selectedLead}
        onClose={() => setSelectedLeadId(null)}
        onUpdateLead={handleUpdateLead}
        onAddActivity={handleAddLeadActivity}
        onConvertLead={handleConvertLead}
        onDeleteLead={handleDeleteLead}
        onToast={addToast}
      />

      <NewLeadModal
        open={newLeadOpen}
        stores={stores}
        products={products}
        customers={customers}
        defaultStore={selectedStore}
        defaultProduct={newLeadDefaultProduct}
        onClose={() => setNewLeadOpen(false)}
        onSubmit={handleCreateLead}
      />

      <NewCustomerModal
        open={newCustomerOpen}
        stores={stores}
        defaultStore={selectedStore}
        onClose={() => setNewCustomerOpen(false)}
        onSubmit={handleCreateCustomer}
      />

      <NewTicketModal
        open={newTicketOpen}
        stores={stores}
        customers={customers}
        products={products}
        onClose={() => setNewTicketOpen(false)}
        onSubmit={handleCreateTicket}
      />

      <EditProductModal
        product={editingProduct}
        stores={stores}
        onClose={() => setEditingProduct(null)}
        onSave={handleSaveProduct}
      />

      <ChallanModal order={challanOrder} onClose={() => setChallanOrder(null)} />

      <div className="toast-container">
        {toasts.map((t) => (
          <div className="toast" key={t.id}>
            {t.message}
          </div>
        ))}
      </div>
    </Layout>
  );
}
