import '@testing-library/jest-dom'
import { server } from './server'

// Never let a test reach a real backend that happens to run on this computer
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))
afterEach(() => {
    server.resetHandlers()
    localStorage.clear()
})
afterAll(() => server.close())

// jsdom has the dialog element, but not its functions
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true
}
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.open = false
}
