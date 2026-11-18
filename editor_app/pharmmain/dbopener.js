function newDB()
{
    window.open("../pharmsub/index.html","_self");
}

async function openDB()
{
    const [res] = await showOpenFilePicker({
        types: [
        {
            description: "База данных",
            accept: {
            "application/octet-stream": [".db"],
            },
        },
        ],
        excludeAcceptAllOption: true,
        multiple: false,
    });
    console.log(res);
    // window.open("../pharmsub/index.html","_self");
}

function test()
{
    console.log("test. " + sessionStorage.getItem("opentype"));
}