(()=>{
    const form=document.getElementById("unlock"),input=document.getElementById("password"),btn=form.querySelector("button"),error=document.getElementById("error");
    form.onsubmit=async event=>{
        event.preventDefault();
        if(btn.disabled)return;
        btn.disabled=true;
        error.textContent="";
        btn.textContent="Opening…";
        try{
            if(!crypto.subtle||!window.DecompressionStream)throw Error("browser");
            const response=await fetch("preview.bin",{cache:"no-store",credentials:"omit",redirect:"error"});
            if(!response.ok)throw Error("network");
            const payload=new Uint8Array(await response.arrayBuffer());
            const raw=await crypto.subtle.importKey("raw",new TextEncoder().encode(input.value),"PBKDF2",false,["deriveKey"]);
            input.value="";
            const key=await crypto.subtle.deriveKey({name:"PBKDF2",salt:payload.slice(0,16),iterations:600000,hash:"SHA-256"},raw,{name:"AES-GCM",length:256},false,["decrypt"]);
            const clear=await crypto.subtle.decrypt({name:"AES-GCM",iv:payload.slice(16,28)},key,payload.subarray(28));
            const html=await new Response(new Blob([clear]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
            document.open();
            document.write(html);
            document.close();
        }catch(e){
            error.textContent=e.name==="OperationError"?"Couldn’t unlock the preview. Check the team password.":e.message==="browser"?"Open this link in a current browser.":"Couldn’t load the preview. Refresh and try again.";
            input.focus();
            btn.textContent="Open preview →";
            btn.disabled=false;
        }
    };
})();

