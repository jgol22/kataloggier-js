import { Routes, Route } from "react-router-dom";

import Header from "./components/Header";
import Footer from "./components/Footer";

import HomePage from "./pages/HomePage";
import GamesListPage from "./pages/GamesListPage";
import GameDetailsPage from "./pages/GameDetailsPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ContactPage from "./pages/ContactPage";

// nowe strony
import ProfilePage from "./pages/ProfilePage";
import FavoritesPage from "./pages/FavoritesPage";
import NewGamePage from "./pages/NewGamePage";
import EditGamePage from "./pages/EditGamePage";
import ReportContentPage from "./pages/ReportContentPage";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import AdminGamesPage from "./pages/admin/AdminGamesPage";
import AdminCommentsPage from "./pages/admin/AdminCommentsPage";
import AdminUsersPage from "./pages/admin/AdminUsersPage";
import AdminPendingGamesPage from "./pages/admin/AdminPendingGamesPage"
import AdminContactMessagesPage from "./pages/admin/AdminContactMessagesPage";
import { RequireAuth, RequireAdmin } from "./components/RouteGuards";

function App() {
    return (
        <div className="min-h-screen flex flex-col">
            <Header />

            <main className="flex-1 container mx-auto px-4 py-8">
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/gry" element={<GamesListPage />} />
                    <Route path="/gry/:id" element={<GameDetailsPage />} />

                    <Route
                        path="/profil"
                        element={
                            <RequireAuth>
                                <ProfilePage />
                            </RequireAuth>
                        }
                    />
                    <Route
                        path="/ulubione"
                        element={
                            <RequireAuth>
                                <FavoritesPage />
                            </RequireAuth>
                        }
                    />
                    <Route
                        path="/gry/nowa"
                        element={
                            <RequireAuth>
                                <NewGamePage />
                            </RequireAuth>
                        }
                    />
                    <Route
                        path="/gry/:id/edytuj"
                        element={
                            <RequireAuth>
                                <EditGamePage />
                            </RequireAuth>
                        }
                    />
                    <Route
                        path="/zglos/:typ/:id"
                        element={
                            <RequireAuth>
                                <ReportContentPage />
                            </RequireAuth>
                        }
                    />

                    <Route
                        path="/admin"
                        element={
                            <RequireAdmin>
                                <AdminDashboardPage />
                            </RequireAdmin>
                        }
                    />

                    <Route
                        path="/admin/propozycje"
                        element={
                            <RequireAdmin>
                                <AdminPendingGamesPage />
                            </RequireAdmin>
                        }
                    />

                     <Route
                                            path="/admin/wiadomosci"
                                            element={
                                                <RequireAdmin>
                                                    <AdminContactMessagesPage />
                                                </RequireAdmin>
                                            }
                                        />

                    <Route
                        path="/admin/gry"
                        element={
                            <RequireAdmin>
                                <AdminGamesPage />
                            </RequireAdmin>
                        }
                    />
                    <Route
                        path="/admin/komentarze"
                        element={
                            <RequireAdmin>
                                <AdminCommentsPage />
                            </RequireAdmin>
                        }
                    />
                    <Route
                        path="/admin/uzytkownicy"
                        element={
                            <RequireAdmin>
                                <AdminUsersPage />
                            </RequireAdmin>
                        }
                    />

                    {/* publiczne */}
                    <Route path="/logowanie" element={<LoginPage />} />
                    <Route path="/rejestracja" element={<RegisterPage />} />
                    <Route path="/kontakt" element={<ContactPage />} />
                </Routes>
            </main>

            <Footer />
        </div>
    );
}

export default App;
