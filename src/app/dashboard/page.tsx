'use client'

import { useEffect, useState } from "react"
import { createClient } from "@/lib/client"

export default function Dashboard() {
    const supabase = createClient()

    const [user, setUser] = useState<any>(null)
    const [title, setTitle] = useState("")
    const [content, setContent] = useState("")
    const [memories, setMemories] = useState<any[]>([])

    useEffect(() => {
        getUser()
        fetchMemories()
    }, [])

    const getUser = async () => {
        const { data } = await supabase.auth.getUser()
        setUser(data.user)
    }

    const fetchMemories = async () => {
        const { data } = await supabase.from("memories").select("*").order("created_at", { ascending: false })
        if (data) setMemories(data)
    }

    const addMemory = async () => {
        if (!title || !content) return alert("Enter title & content")

        const { data: userData } = await supabase.auth.getUser()
        const user = userData.user

        const { error } = await supabase.from("memories").insert([
            {
                user_id: user?.id,
                title,
                content,
                type: "note"
            }
        ])

        if (error) {
            alert("Error saving memory")
            console.log(error)
        } else {
            setTitle("")
            setContent("")
            fetchMemories()
        }
    }

    return (
        <div style={{ padding: "40px", maxWidth: "800px" }}>
            <h1>Dashboard</h1>
            {user && <p>Logged in as: {user.email}</p>}

            <hr style={{ margin: "20px 0" }} />

            <h2>Add Memory</h2>
            <input
                placeholder="Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={{ width: "100%", padding: 10, marginBottom: 10 }}
            />
            <textarea
                placeholder="Write your memory..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                style={{ width: "100%", padding: 10, height: 100 }}
            />
            <button onClick={addMemory} style={{ marginTop: 10, padding: 10 }}>
                Save Memory
            </button>

            <hr style={{ margin: "30px 0" }} />

            <h2>Your Memories</h2>
            {memories.map((m) => (
                <div key={m.id} style={{ border: "1px solid gray", padding: 10, marginBottom: 10 }}>
                    <h3>{m.title}</h3>
                    <p>{m.content}</p>
                </div>
            ))}
        </div>
    )
}
