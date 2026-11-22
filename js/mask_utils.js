import { app, ComfyApp } from "../../scripts/app.js";

export function setup_mask_events() {
    const SEL = '[data-testid="mask-editor-root"]';
    let open = false;

    const hasEditor = (nodes) =>
    [...nodes].some(
        (n) => n.nodeType === 1 && (n.matches?.(SEL) || n.querySelector?.(SEL))
    );

    new MutationObserver((mutations) => {
    for (const m of mutations) {
        if (!open && hasEditor(m.addedNodes)) {
            open = true;
            window.dispatchEvent(new CustomEvent("maskeditor:opened"));
        } else if (open && hasEditor(m.removedNodes)) {
            open = false;
            window.dispatchEvent(new CustomEvent("maskeditor:closed"));
        }
    }
    }).observe(document.body, { childList: true, subtree: true });
}

export function open_maskeditor(node) {
    if (ComfyApp.open_maskeditor) { 
        ComfyApp.copyToClipspace(node)
        ComfyApp.clipspace_return_node = node
        ComfyApp.open_maskeditor()
    } else {
        const me_extension = app.extensions.find((e)=>(e.name=='Comfy.MaskEditor'))
        const me_command = me_extension.commands.find((c)=>(c.id=='Comfy.MaskEditor.OpenMaskEditor'))
        app.canvas.selected_nodes = [node,]
        me_command.function()
    }
}