import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Route, Routes } from 'react-router-dom'
import userEvent from '@testing-library/user-event'
import IssuesPage from './IssuesPage'
import { server } from '../test/server'
import { http, HttpResponse } from 'msw'


const createFakeToken = (payload: object) => {
    const header = btoa(JSON.stringify({ alg: 'none', typ: 'JWT' }))
    const body = btoa(JSON.stringify(payload))
    return `${header}.${body}.fakesignature`
}

describe('IssuesPage', () => {
    beforeEach(() => {
        localStorage.setItem('token', createFakeToken({ userId: 1 }))
    })

    test('should render issues page', () => {
        render(
            <MemoryRouter initialEntries={['/workspace/7/projects/1/issues']}>
                <Routes>
                    <Route path="/workspace/:workspaceId/projects/:id/issues" element={<IssuesPage />} />
                </Routes>
            </MemoryRouter>
        )
        expect(screen.getByRole('heading', { name: /Issues/i })).toBeInTheDocument()
    })

    test('should show loading state initially', async () => {
        render(
            <MemoryRouter initialEntries={['/workspace/7/projects/1/issues']}>
                <Routes>
                    <Route path="/workspace/:workspaceId/projects/:id/issues" element={<IssuesPage />} />
                </Routes>
            </MemoryRouter>
        )
        expect(screen.getByText('Loading issues...')).toBeInTheDocument()
    })

    test('should display projects from API', async () => {
        render(
            <MemoryRouter initialEntries={['/workspace/7/projects/1/issues']}>
                <Routes>
                    <Route path="/workspace/:workspaceId/projects/:id/issues" element={<IssuesPage />} />
                </Routes>
            </MemoryRouter>
        )
        expect(await screen.findByText('FakeTitle')).toBeInTheDocument()
    })

    test('should show empty state when no issues', async () => {
        server.use(
            http.get(`*/api/issues/project/:id`, () => {
                return HttpResponse.json({
                    content: [],
                    totalPages: 0,
                    totalElements: 0,
                    pageNumber: 0,
                    last: true,
                    first: true
                })
            })
        )
        render(
            <MemoryRouter initialEntries={['/workspace/7/projects/1/issues']}>
                <Routes>
                    <Route path="/workspace/:workspaceId/projects/:id/issues" element={<IssuesPage />} />
                </Routes>
            </MemoryRouter>
        )
        expect(await screen.findByText('No issues found. Add one below.')).toBeInTheDocument()
    })

    test('should filter issues by status', async () => {
        render(
            <MemoryRouter initialEntries={['/workspace/7/projects/1/issues']}>
                <Routes>
                    <Route path="/workspace/:workspaceId/projects/:id/issues" element={<IssuesPage />} />
                </Routes>
            </MemoryRouter>
        )
        const user = userEvent.setup()
        await user.click(screen.getByRole('button', { name: /To do/i }))
        expect(await screen.findByText('FakeTitle2')).toBeInTheDocument()
        expect(screen.queryByText('FakeTitle')).not.toBeInTheDocument()
    })

    test('should create a new issue', async () => {
        render(
            <MemoryRouter initialEntries={['/workspace/7/projects/1/issues']}>
                <Routes>
                    <Route path="/workspace/:workspaceId/projects/:id/issues" element={<IssuesPage />} />
                </Routes>
            </MemoryRouter>
        )
        const user = userEvent.setup()
        await user.type(screen.getByPlaceholderText(/Issue title/i), 'testIssue')
        await user.type(screen.getByPlaceholderText(/Issue description/i), 'IssueDescriptionTest')
        await user.selectOptions(screen.getAllByRole('combobox')[0], 'DONE')
        await user.selectOptions(screen.getAllByRole('combobox')[1], 'MEDIUM')
        await user.click(screen.getByRole('button', { name: /Create Issue/i }))
        expect(await screen.findByText('testIssue')).toBeInTheDocument()
    })

    test('should delete issue', async () => {
        render(
            <MemoryRouter initialEntries={['/workspace/7/projects/1/issues']}>
                <Routes>
                    <Route path="/workspace/:workspaceId/projects/:id/issues" element={<IssuesPage />} />
                </Routes>
            </MemoryRouter>
        )
        const user = userEvent.setup()
        await screen.findByText('FakeTitle')
        await user.click(screen.getAllByRole('button', { name: /delete/i })[0])
        await user.click(screen.getByRole('button', { name: 'Delete issue' }))
        expect(screen.queryByText('FakeTitle')).not.toBeInTheDocument()
    })
})