import React from 'react';
import { Routes, Route, useParams, useSearchParams } from 'react-router-dom';
import Login from '../pages/auth/Login';
import Logout from '../pages/auth/Logout';
import Dashboard from '../pages/dashboard/Dashboard';
import Layout from '../layout/Layout';
import Companies from '../pages/companies/Companies';
import CompaniesAdd from '../pages/companies/CompaniesAdd';
import CompaniesEdit from '../pages/companies/CompaniesEdit';
import Items from '../pages/items/Items';
import ItemsAdd from '../pages/items/ItemsAdd';
import ItemsEdit from '../pages/items/ItemsEdit';
import Users from '../pages/users/Users';
import Ledgers from '../pages/ledgers/Ledgers';
import NewTab from '../pages/newtab/NewTab';

const ItemsAddWrapper = () => {
  const [searchParams] = useSearchParams();
  const company = searchParams.get('company');
  return <ItemsAdd key={`add-${company || 'new'}`} />;
};

const ItemsEditWrapper = () => {
  const { id } = useParams();
  return <ItemsEdit key={id} />;
};

const Router = () => {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/logout" element={<Logout />} />
      <Route element={<Layout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/companies" element={<Companies />} />
        <Route path="/companies/add" element={<CompaniesAdd />} />
        <Route path="/companies/edit/:id" element={<CompaniesEdit />} />
        <Route path="/items" element={<Items />} />
        <Route path="/items/add" element={<ItemsAddWrapper />} />
        <Route path="/items/edit/:id" element={<ItemsEditWrapper />} />
        <Route path="/users" element={<Users />} />
        <Route path="/ledgers" element={<Ledgers />} />
        <Route path="/newtab" element={<NewTab />} />
      </Route>
    </Routes>
  );
};

export default Router;
