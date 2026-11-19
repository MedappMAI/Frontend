async function newDB()
{
    await window.database.new();
    window.open("../pharmsub/index.html","_self");
}

async function openDB()
{
    const openRes = await window.database.open();
    
    if(!openRes)
    {
        return;
    }

    window.open("../pharmsub/index.html","_self");
}