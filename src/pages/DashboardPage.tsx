
import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar'
import { getAllProjectsByWorkspaceId, type Project } from '../services/ProjectService';
import { getAllIssuesByWorkspaceId, type Issue } from '../services/IssueService';
import "./DashboardPage.css";
import { Link } from 'react-router-dom';
import { errorMessage } from "../services/api";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";

function DashboardPage() {

    const [issues, setIssues] = useState<Issue[]>([]);
    const [projects, setProjects] = useState<Project[]>([]);

    const token = localStorage.getItem('token')
    const payload = token ? token.split('.')[1] : ''
    const decoded = payload ? JSON.parse(atob(payload)) : { sub: 'User' }

    const { workspaceId } = useParams<{ workspaceId: string }>();


    useEffect(() => {
        getAllProjectsByWorkspaceId(Number(workspaceId))
        .then(data => setProjects(data))
        .catch((error) => toast.error(errorMessage(error)))
    }, [workspaceId])
    useEffect(() => {
         getAllIssuesByWorkspaceId(Number(workspaceId))
        .then(data => setIssues(data))
        .catch((error) => toast.error(errorMessage(error)))
    }, [workspaceId])



    
    return (
    <div className="dashboard-container">
        <Navbar />
        <div className="dashboard-content">
            <div className="dashboard-header">
                <h1>Dashboard</h1>
                <p>Welcome back, {decoded.sub}!</p>
            </div>
            <div className="stats-grid">
                <div className="stat-card">
                    <h3><Link to={`/workspace/${workspaceId}/projects`}>Total Projects</Link></h3>
                    <span>{projects.length}</span>
                </div>
                <div className="stat-card">
                    <h3><Link to={`/workspace/${workspaceId}/projects`}>Total Issues</Link></h3>
                    <span>{issues.length}</span>
                </div>
                <div className="stat-card todo">
                    <h3>To Do</h3>
                    <span>{issues.filter(i => i.status === "TO_DO").length}</span>
                </div>
                <div className="stat-card inprogress">
                    <h3>In Progress</h3>
                    <span>{issues.filter(i => i.status === "IN_PROGRESS").length}</span>
                </div>
                <div className="stat-card inreview">
                    <h3>In Review</h3>
                    <span>{issues.filter(i => i.status === "IN_REVIEW").length}</span>
                </div>
                <div className="stat-card done">
                    <h3>Done</h3>
                    <span>{issues.filter(i => i.status === "DONE").length}</span>
                </div>
            </div>
        </div>
    </div>
)
}

export default DashboardPage
