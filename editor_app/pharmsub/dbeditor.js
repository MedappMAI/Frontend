class Interaction
{
    constructor(id, components, comment, danger)
    {
        this.id = id;
        this.makeInteractionRow("", comment, danger);
        
        const inter = this;
        
        this.componentsInput.value = components;
        this.componentsInput.addEventListener("change", () => inter.componentsChanged());
        
        this.commentInput.value = comment;
        this.commentInput.addEventListener("change", () => inter.commentChanged());
        
        this.dangerInput.value = danger;
        this.dangerInput.addEventListener("change", () => inter.dangerChanged());
        
        const list = document.getElementById("interactions-list");
        list.appendChild(this.row);
    }

    static async fromSQLResult(dbInteraction)
    {
        const components = await window.database.getInteractionComponents(dbInteraction.id);
        const componentsStr = components.map((x) => x.name).join(", ");

        return new Interaction(dbInteraction.id, componentsStr, dbInteraction.comment, dbInteraction.level);
    }

    get components()
    {
        return this.componentsInput.value;
    };
    get comment()
    {
        return this.commentInput.value;
    }
    get danger()
    {
        return this.dangerInput.value;
    }

    makeInteractionRow()
    {
        const row = document.createElement("div");
        row.className = "interaction-row";

        const bg = document.createElement("img");
        bg.className = "interaction-bg";
        bg.src = "img/rectangle-98.svg";
        row.appendChild(bg);

        const components = document.createElement("input");
        components.className = "interaction-components";
        components.placeholder = "Введите текст.";
        row.appendChild(components);
        this.componentsInput = components;

        const comment = document.createElement("input");
        comment.className = "interaction-comment";
        comment.placeholder = "Введите текст.";
        row.appendChild(comment);
        this.commentInput = comment;

        const danger = document.createElement("input");
        danger.className = "interaction-danger";
        danger.placeholder = "Введите текст.";
        row.appendChild(danger);
        this.dangerInput = danger;

        this.row = row;
    }

    async componentsChanged()
    {
        if(await this.deleteIfEmpty())
        {
            return;
        }

        await window.database.deleteInteractionObjectsByInteractionID(this.id);

        const newComponentNames = this.components.split(',').map((x) => x.trim());
        // const newComponents = [];
        for(let i = 0; i < newComponentNames.length; i++)
        {
            const componentName = newComponentNames[i];
            let component = await window.database.getObjectByName(componentName);
            if(component == null)
            {
                const response = await window.database.selectObjectType("Выберите тип для нового объекта \"" + componentName + "\"");
                if(response.canceled)
                {
                    continue;
                }

                component = await window.database.createObject(componentName, response.selectedType);
            }

            // newComponents.push(component);
            await window.database.createInteractionObject(this.id, component.id);
        }
        
        // this.componentsInput.value = newComponents.map((x) => x.name).join(", ");
        this.componentsInput.value = (await window.database.getInteractionComponents(this.id)).map((x) => x.name).join(", ");
    }

    async commentChanged()
    {
        if(await this.deleteIfEmpty())
        {
            return;
        }

        await window.database.setComment(this.id, this.comment);
    }

    async dangerChanged()
    {
        if(await this.deleteIfEmpty())
        {
            return;
        }

        await window.database.setLevel(this.id, this.danger);
    }

    async deleteIfEmpty()
    {
        if((this.components.length > 0) || (this.comment.length > 0) || (this.danger.length > 0))
        {
            return false;
        }

        await window.database.deleteInteraction(this.id);
        this.row.remove();
        return true;
    }
}

async function newInteraction()
{
    const dbInteraction = await window.database.createInteraction("", "");
    const interaction = await Interaction.fromSQLResult(dbInteraction);
    interaction.row.scrollIntoView();
}

async function onLoad()
{
    const interactions = await window.database.getAllInteractions();
    for(let i = 0; i < interactions.length; i++)
    {
        const dbInteraction = interactions[i];
        await Interaction.fromSQLResult(dbInteraction);
    }
}

window.addEventListener("load", onLoad);