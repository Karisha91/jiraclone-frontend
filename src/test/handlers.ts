import { http, HttpResponse } from 'msw'
import type { Status } from '../services/IssueService'
import type { Priority } from '../services/IssueService'


const fakeProjects = [
    { id: 1, projectName: "FakeProject1", description: "FakeDesc", workspaceId: 1, issues: [] },
    { id: 2, projectName: "FakeProject2", description: "FakeDesc2", workspaceId: 1, issues: [] }
]
const fakeIssues = [
    {id: 1,title:"FakeTitle", description: "fakeDesc", status: "IN_REVIEW", priority: "LOW"},
    {id: 2,title:"FakeTitle2", description: "fakeDesc2", status: "TO_DO", priority: "HIGH"},
    {id: 3,title:"FakeTitle3", description: "fakeDesc3", status: "DONE", priority: "MEDIUM"},
    {id: 4,title:"FakeTitle4", description: "fakeDesc4", status: "IN_PROGRESS", priority: "CRITICAL"}
]
const fakeComments = [
    {id: 1, content: "Introduced testing for issue page", createdAt: "2026-05-03T10:00:00", author: "Ivan"},
    {id: 2, content: "FakeComment2", createdAt: "2026-05-03T10:00:00", author: "Marko"},
    {id: 3, content: "FakeComment3", createdAt: "2026-05-03T10:00:00", author: "Petar"}]
    
const fakeDevelopers = [
    { id: 2, username: "Marko" },
    { id: 3, username: "Petar" }
]
const fakeWorkspaces = [
    { id: 1, name: "FakeWorkspace1", description: "FakeDesc", createdAt: "2026-05-03T10:00:00", owner: { id: 1, username: "Ivan" }, members: [], projects: [] }
]


export const handlers = [
    http.post('*/api/auth/login', () => {
        return HttpResponse.json(
            { message: 'Invalid credentials' },
           { status: 401}
        )
        }),
        http.get(`*/api/workspace`, () => {
    return HttpResponse.json(fakeWorkspaces)
}),

    http.post(`*/api/auth/register`,() => {
        return HttpResponse.json(
            { message: 'Registration failed. Please check your details and try again.' },
           { status: 400}
        )
    }),
    http.get(`*/api/workspace/:workspaceId/projects`, () => {
    return HttpResponse.json(fakeProjects)
}),
http.get(`*/api/workspace/:workspaceId/issues`, () => {
    return HttpResponse.json(fakeIssues)
}),

    http.get(`*/api/projects`, () => {
        return HttpResponse.json(fakeProjects)
    }),
    http.get(`*/api/issues`, () => {
        return HttpResponse.json(fakeIssues)
    }),
    http.delete(`*/api/projects/:id`, ({ params }) => {
        const { id } = params
        return HttpResponse.json(
            {message: `Project ${id} deleted`},
            {status: 200}
            ) 
        
    }),
    http.get(`*/api/workspace/:workspaceId`, () => {
    return HttpResponse.json({ ...fakeWorkspaces[0], members: fakeDevelopers })
}),
    http.get(`*/api/users/me`, () => {
    return HttpResponse.json({ id: 1, username: "Ivan", email: "ivan@example.com", role: "DEVELOPER", avatarUrl: null, subscriptionStatus: "FREE" })
}),
    http.get(`*/api/notifications`, () => {
    return HttpResponse.json([])
}),
http.put(`*/api/issues/:id/assign`, async ({ params, request }) => {
    const { id } = params
    const body = await request.json() as { assigneeId: number }
    return HttpResponse.json({
        id: Number(id),
        title: "TestIssue",
        description: "TestDescription",
        status: "IN_REVIEW",
        priority: "LOW",
        projectName: "TestProject",
        reporterUsername: "Ivan",
        assigneeUsername: fakeDevelopers.find(d => d.id === body.assigneeId)?.username ?? null,
        projectId: 1
    })
}),
    http.post(`*/api/projects`, async ({ request }) => {
    const body = await request.json() as {projectName: string, description: string}
    return HttpResponse.json({ id: 3, projectName: body.projectName, description: body.description, workspaceId: 1, issues: [] })
}),
    http.get(`*/api/issues/:id`, ({ params }) => {
        const { id } = params
        return HttpResponse.json({id: 5, 
            title:"TestIssue", 
            description: "TestDescription",
             status: "IN_REVIEW", priority: "LOW", 
             projectName: "TestProject", 
             reporterUsername: "Ivan", 
             assigneeUsername: "Marko", 
             projectId: 1,
             workspaceId: 7})

    }),
    http.get(`*/api/comments/:id`, ({ params }) => {
        const { id } = params
        return HttpResponse.json({
        content: fakeComments,
        totalPages: 1,
        totalElements: 4,
        pageNumber: 0,
        last: true,
        first: true
    })

    }),
    http.post(`*/api/comments`, async ({request}) => {
        const body = await request.json() as {content: String}
        return HttpResponse.json({id: 1, content:body.content, createdAt:"2026-05-03T10:00:00", author: "Ivan" })

    }),
    http.delete(`*/api/comments/:id`, ({ params }) => {
            const { id } = params
            return HttpResponse.json(
                {message: `Comment ${id} deleted`},
                {status: 200}
                ) 
    }),
    http.put(`*/api/issues/:id`, async  ({ params, request }) => {
         const { id } = params
         const body = await request.json() as {title: String, description: String, status: Status, priority: Priority}
         return HttpResponse.json({id: 5, title: body.title, description: body.description, status: body.status, priority: body.priority})
    }),
    http.get(`*/api/issues/project/:id`, ({ request }) => {
    const query = new URL(request.url).searchParams
    const content = fakeIssues.filter(issue =>
        (!query.get('status') || issue.status === query.get('status')) &&
        (!query.get('priority') || issue.priority === query.get('priority')))
    return HttpResponse.json({
        content,
        totalPages: 1,
        totalElements: content.length,
        pageNumber: 0,
        last: true,
        first: true
    })
}),
    http.post('*/api/issues', async ({ request }) => {
    const body = await request.json() as { title: string, description: string, status: Status, priority: Priority }
    return HttpResponse.json({ id: 5, title: body.title, description: body.description, status: body.status, priority: body.priority, projectId: 1 })
}),
http.delete('*/api/issues/:id', ({ params }) => {
    const { id } = params
    return HttpResponse.json(
        { message: `Issue ${id} deleted` },
        { status: 200 }
    )
})

]