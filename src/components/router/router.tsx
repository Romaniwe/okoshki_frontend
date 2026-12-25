import {Routes, Route, Navigate, useNavigate} from "react-router-dom";
import Collections from "../../pages/Collections/collections";
import { useAuth } from "../../context/AuthContext";
import {MasterRegistration} from "../../pages/master/MasterRegistration";
import {PrivateRoute} from "./privateRoute";
import {MasterDashboard} from "../../pages/master/MasterDashboard";
import {SmartSearch} from "../SmartSearch/SmartSearch";
import {CategoriesView} from "../../pages/CategoryViews/CategoryViews";
import {CategoryMasters} from "../../pages/CategoryMasters/CategoryMasters";
import {AdminDashboard} from "../admin/AdminDashboard";


export default function AppRouter() {
    const { user, loading } = useAuth();
    if (loading) return null;
    return (
        <Routes>

            <Route path="/" element={<Collections />} />
            <Route path="/category/:id" element={<CategoryMasters />} />


            <Route path="/master/dashboard" element={
                <PrivateRoute user={user} loading={loading}>
                <MasterDashboard/>
                </PrivateRoute>
            }/>

            <Route path="/smart-search" element={
                    <SmartSearch/>
            }/>

            <Route path="/categories" element={
                <CategoriesView/>
            }/>

            <Route path="/master/register" element={
                    <MasterRegistration />
            }/>

            <Route path="/admin/dashboard" element={
                <AdminDashboard/>
            }/>


            <Route path="*" element={<Navigate to="/" replace />} />

        </Routes>
    );
}