import '@fontsource-variable/nunito'
import '@fontsource/jetbrains-mono/400.css'
import { mount } from 'svelte'
import App from './app/App.svelte'
import './app/theme.css'

export default mount(App, { target: document.getElementById('app')! })
