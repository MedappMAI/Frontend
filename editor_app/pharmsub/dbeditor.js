const undoStack = [];
let editRevision = 0;
let savedRevision = 0;

class Interaction
{    
    constructor(id, components, comment, danger)
    {
        this.id = id;

        const list = document.getElementById("interactions-list");
        this.makeInteractionRow(components, comment, danger);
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
        return this._components;
    };
    set components(value)
    {
        this._components = value;
        this.componentsInput.value = value;
    }

    get comment()
    {
        return this._comment;
    }
    set comment(value)
    {
        this._comment = value;
        this.commentInput.value = value;
    }

    get danger()
    {
        return this._danger;
    }
    set danger(value)
    {
        this._danger = value;
        this.dangerInput.value = value;
    }

    makeInteractionRow(componentsValue, commentValue, dangerValue)
    {
        const row = document.createElement("div");
        row.className = "interaction-row";
        this.row = row;

        const fields = [
            ["components", "interaction-components", componentsValue],
            ["comment", "interaction-comment", commentValue],
            ["danger", "interaction-danger", dangerValue]
        ];

        for (const [field, headingID, value] of fields)
        {
            const heading = document.getElementById(headingID).textContent;
            const label = document.createElement("label");
            const caption = document.createElement("span");
            caption.textContent = heading;

            const input = document.createElement("input");
            input.setAttribute("aria-label", heading);
            input.addEventListener("change", () => this[`${field}Changed`]());
            this[`${field}Input`] = input;
            this[field] = value;

            label.append(caption, input);
            row.appendChild(label);
        }
    }

    async componentsChanged()
    {
        editRevision++;
        await window.database.deleteInteractionObjectsByInteractionID(this.id);

        const oldInteractionComponents = await window.database.getInteractionComponents(this.id);
        const inputValue = this.componentsInput.value.trim();
        const addedObjects = [];

        if(inputValue.length > 0)
        {
            const newComponentNames = inputValue.split(',').map((x) => x.trim());
            // const newComponents = [];
            for(let i = 0; i < newComponentNames.length; i++)
            {
                const componentName = newComponentNames[i];
                if(componentName == null || componentName.length == 0)
                {
                    continue;
                }

                let component = await window.database.getObjectByName(componentName);
                if(component == null)
                {
                    const response = await window.database.selectObjectType("Выберите тип для нового объекта \"" + componentName + "\"");
                    if(response.canceled)
                    {
                        continue;
                    }

                    component = await window.database.createObject(componentName, response.selectedType);
                    addedObjects.push(component);
                }

                // newComponents.push(component);
                await window.database.createInteractionObject(this.id, component.id);
            }
        }
        
        const oldComponentStr = this.components;
        this.components = (await window.database.getInteractionComponents(this.id)).map((x) => x.name).join(", ");
        undoStack.push([async() =>
        {
            await window.database.deleteInteractionObjectsByInteractionID(this.id);
            for(let i = 0; i < oldInteractionComponents.length; i++)
            {
                const component = oldInteractionComponents[i];
                await window.database.createInteractionObject(this.id, component.object_id);
            }

            for(let i = 0; i < addedObjects.length; i++)
            {
                await window.database.deleteObject(addedObjects[i].id);
            }

            this.components = oldComponentStr;
            this.componentsInput.focus();
        }]);

        if(inputValue.length == 0)
        {
            await this.deleteIfEmpty();
        }
    }

    async commentChanged()
    {
        editRevision++;
        const oldComment = this.comment;
        this._comment = this.commentInput.value;
        
        await window.database.setComment(this.id, this.comment);
        undoStack.push([async () =>
        {
            await window.database.setComment(this.id, oldComment);
            this.comment = oldComment;
            this.commentInput.focus();
        }]);

        await this.deleteIfEmpty();
    }

    async dangerChanged()
    {
        editRevision++;
        const oldDanger = this.danger;
        this._danger = this.dangerInput.value;

        await window.database.setLevel(this.id, this.danger);
        undoStack.push([async () =>
        {
            await window.database.setLevel(this.id, oldDanger);
            this.danger = oldDanger;
            this.dangerInput.focus();
        }]);
        
        await this.deleteIfEmpty();
    }

    async deleteIfEmpty()
    {
        if((this.components.length > 0) || (this.comment.length > 0) || (this.danger.length > 0))
        {
            return false;
        }

        const oldInteractionComponents = await window.database.getInteractionComponents(this.id);
        const oldParent = this.row.parentNode;
        const oldNextSibling = this.row.nextSibling;

        await this.delete();
        undoStack.push([async() =>
        {
            await window.database.createInteractionWithID(this.id, this.comment, this.danger);
            await window.database.deleteInteractionObjectsByInteractionID(this.id);
            for(let i = 0; i < oldInteractionComponents.length; i++)
            {
                const component = oldInteractionComponents[i];
                await window.database.createInteractionObject(this.id, component.object_id);
            }

            const list = document.getElementById("interactions-list");
            this.makeInteractionRow(this.components, this.comment, this.danger);
            oldParent.insertBefore(this.row, oldNextSibling);
        }]);
        return true;
    }

    async delete()
    {
        await window.database.deleteInteractionObjectsByInteractionID(this.id);
        await window.database.deleteInteraction(this.id);
        this.row.remove();
    }
}

async function save()
{
    const revision = editRevision;
    if (await window.database.save())
    {
        savedRevision = revision;
    }
}

function backToMainMenu()
{
    if (editRevision !== savedRevision &&
        !window.confirm("Есть несохранённые изменения. Вернуться в главное меню без сохранения?"))
    {
        return;
    }

    window.location.assign("../pharmmain/index.html");
}

async function undo()
{
    if(undoStack.length == 0)
    {
        return;
    }

    editRevision++;
    const undoStep = undoStack.pop();
    for(let i = undoStep.length - 1; i >= 0; i--)
    {
        const undoAction = undoStep[i];
        if(undoAction == null)
        {
            continue;
        }

        await undoAction();
    }
}

async function newInteraction()
{
    editRevision++;
    const dbInteraction = await window.database.createInteraction("", "");
    const interaction = await Interaction.fromSQLResult(dbInteraction);
    interaction.row.scrollIntoView();

    undoStack.push([async() =>
    {
        interaction.delete();
    }]);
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