"use client";

import { useState } from "react";
import { Markdown } from "@/components/markdown";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import {
  saveBlogPostAction,
  saveProjectAction,
  saveSkillAction,
  saveTimelineAction,
} from "@/lib/actions";
import { slugify, slugifyInput } from "@/lib/utils";
import type { BlogPost, Project, Skill, TimelineItem } from "@/lib/types";

function StatusSelect({ defaultValue }: { defaultValue?: string }) {
  return (
    <div>
      <Label htmlFor="status">Status</Label>
      <Select id="status" name="status" defaultValue={defaultValue ?? "draft"}>
        <option value="draft">Draft (hidden from public)</option>
        <option value="published">Published</option>
      </Select>
    </div>
  );
}

export function ProjectForm({ project }: { project?: Project }) {
  const [title, setTitle] = useState(project?.title ?? "");
  const [slug, setSlug] = useState(project?.slug ?? "");
  return (
    <form action={saveProjectAction} className="grid gap-4 sm:grid-cols-2">
      {project && <input type="hidden" name="id" value={project.id} />}
      <div>
        <Label htmlFor="title">Title *</Label>
        <Input id="title" name="title" required value={title}
          onChange={(e) => { setTitle(e.target.value); if (!project) setSlug(slugify(e.target.value)); }} />
      </div>
      <div>
        <Label htmlFor="slug">Slug</Label>
        <Input id="slug" name="slug" value={slug} onChange={(e) => setSlug(slugifyInput(e.target.value))} />
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor="summary">Summary</Label>
        <Textarea id="summary" name="summary" rows={2} defaultValue={project?.summary ?? ""} />
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor="description">Overview / description</Label>
        <Textarea id="description" name="description" rows={4} defaultValue={project?.description ?? ""} />
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor="architectureNotes">Architecture notes</Label>
        <Textarea id="architectureNotes" name="architectureNotes" rows={4} defaultValue={project?.architectureNotes ?? ""} />
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor="challenges">Challenges faced</Label>
        <Textarea id="challenges" name="challenges" rows={4} defaultValue={project?.challenges ?? ""} />
      </div>
      <div>
        <Label htmlFor="image">Cover image upload (cloud storage)</Label>
        <Input id="image" name="image" type="file" accept="image/jpeg,image/png,image/webp,image/gif" />
        <p className="mt-1 text-xs text-[var(--muted-foreground)]">JPG, PNG, WebP or GIF, up to 5 MB (SVG upload is not allowed). Uploading replaces the current image.</p>
      </div>
      <div>
        <Label htmlFor="coverImageUrl">…or cover image URL</Label>
        <Input id="coverImageUrl" name="coverImageUrl" defaultValue={project?.coverImageUrl ?? ""} placeholder="/projects/cover.svg or Supabase storage URL" />
      </div>
      <div>
        <Label htmlFor="liveUrl">Live demo URL</Label>
        <Input id="liveUrl" name="liveUrl" type="url" defaultValue={project?.liveUrl ?? ""} placeholder="https://…" />
      </div>
      <div>
        <Label htmlFor="githubUrl">GitHub repository URL</Label>
        <Input id="githubUrl" name="githubUrl" type="url" defaultValue={project?.githubUrl ?? ""} placeholder="https://github.com/…" />
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor="tags">Tags (comma separated)</Label>
        <Input id="tags" name="tags" defaultValue={project?.tags.map((t) => t.name).join(", ") ?? ""} placeholder="WordPress, WooCommerce, Elementor" />
      </div>
      <StatusSelect defaultValue={project?.status} />
      <div>
        <Label htmlFor="sortOrder">Sort order</Label>
        <Input id="sortOrder" name="sortOrder" type="number" defaultValue={project?.sortOrder ?? 0} />
      </div>
      <label className="flex items-center gap-2 text-sm font-medium">
        <input type="checkbox" name="featured" defaultChecked={project?.featured ?? false} className="h-4 w-4 accent-[var(--accent)]" />
        Featured on home page
      </label>
      <div className="sm:col-span-2">
        <Button type="submit">{project ? "Save changes" : "Create project"}</Button>
      </div>
    </form>
  );
}

export function BlogForm({ post }: { post?: BlogPost }) {
  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [content, setContent] = useState(post?.contentMd ?? "");
  return (
    <form action={saveBlogPostAction} className="grid gap-4 sm:grid-cols-2">
      {post && <input type="hidden" name="id" value={post.id} />}
      <div>
        <Label htmlFor="title">Title *</Label>
        <Input id="title" name="title" required value={title}
          onChange={(e) => { setTitle(e.target.value); if (!post) setSlug(slugify(e.target.value)); }} />
      </div>
      <div>
        <Label htmlFor="slug">Slug</Label>
        <Input id="slug" name="slug" value={slug} onChange={(e) => setSlug(slugifyInput(e.target.value))} />
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor="excerpt">Excerpt</Label>
        <Textarea id="excerpt" name="excerpt" rows={2} defaultValue={post?.excerpt ?? ""} />
      </div>
      <div>
        <Label htmlFor="category">Category</Label>
        <Input id="category" name="category" defaultValue={post?.category ?? "Development"} />
      </div>
      <div>
        <Label htmlFor="tags">Tags (comma separated)</Label>
        <Input id="tags" name="tags" defaultValue={post?.tags.join(", ") ?? ""} placeholder="wordpress, performance" />
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor="coverImageUrl">Cover image URL (optional)</Label>
        <Input id="coverImageUrl" name="coverImageUrl" defaultValue={post?.coverImageUrl ?? ""} placeholder="/projects/cover.svg or Supabase storage URL" />
      </div>
      <div>
        <Label htmlFor="contentMd">Markdown content</Label>
        <Textarea
          id="contentMd"
          name="contentMd"
          rows={18}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="font-mono text-xs leading-relaxed"
          placeholder={"## Heading\n\nWrite in **Markdown**. Code blocks get syntax highlighting."}
        />
      </div>
      <div>
        <span className="mb-1 block text-sm font-medium">Live preview</span>
        <div className="max-h-[480px] overflow-y-auto rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4" aria-live="polite">
          {content.trim() ? <Markdown content={content} /> : (
            <p className="text-sm text-[var(--muted-foreground)]">Start writing to see the preview.</p>
          )}
        </div>
      </div>
      <StatusSelect defaultValue={post?.status} />
      <div className="flex items-end">
        <Button type="submit">{post ? "Save changes" : "Create post"}</Button>
      </div>
    </form>
  );
}

export function SkillForm({ skill }: { skill?: Skill }) {
  const [proficiency, setProficiency] = useState(skill?.proficiency ?? 80);
  return (
    <form action={saveSkillAction} className="grid gap-4 sm:grid-cols-2">
      {skill && <input type="hidden" name="id" value={skill.id} />}
      <div>
        <Label htmlFor="name">Skill name *</Label>
        <Input id="name" name="name" required defaultValue={skill?.name ?? ""} />
      </div>
      <div>
        <Label htmlFor="category">Category</Label>
        <Input id="category" name="category" defaultValue={skill?.category ?? "General"} />
      </div>
      <div>
        <Label htmlFor="proficiency">Proficiency: {proficiency}%</Label>
        <input
          id="proficiency"
          name="proficiency"
          type="range"
          min={0}
          max={100}
          value={proficiency}
          onChange={(e) => setProficiency(Number(e.target.value))}
          className="w-full accent-[var(--accent)]"
        />
      </div>
      <div>
        <Label htmlFor="sortOrder">Sort order</Label>
        <Input id="sortOrder" name="sortOrder" type="number" defaultValue={skill?.sortOrder ?? 0} />
      </div>
      <div className="sm:col-span-2">
        <Button type="submit">{skill ? "Save changes" : "Add skill"}</Button>
      </div>
    </form>
  );
}

export function TimelineForm({ item }: { item?: TimelineItem }) {
  const [isCurrent, setIsCurrent] = useState(item?.isCurrent ?? false);
  return (
    <form action={saveTimelineAction} className="grid gap-4 sm:grid-cols-2">
      {item && <input type="hidden" name="id" value={item.id} />}
      <div>
        <Label htmlFor="type">Type</Label>
        <Select id="type" name="type" defaultValue={item?.type ?? "experience"}>
          <option value="experience">Experience</option>
          <option value="education">Education</option>
        </Select>
      </div>
      <div>
        <Label htmlFor="sortOrder">Sort order</Label>
        <Input id="sortOrder" name="sortOrder" type="number" defaultValue={item?.sortOrder ?? 0} />
      </div>
      <div>
        <Label htmlFor="title">Title *</Label>
        <Input id="title" name="title" required defaultValue={item?.title ?? ""} />
      </div>
      <div>
        <Label htmlFor="organization">Organization *</Label>
        <Input id="organization" name="organization" required defaultValue={item?.organization ?? ""} />
      </div>
      <div>
        <Label htmlFor="location">Location</Label>
        <Input id="location" name="location" defaultValue={item?.location ?? ""} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="startDate">Start date *</Label>
          <Input id="startDate" name="startDate" type="date" required defaultValue={item?.startDate?.slice(0, 10) ?? ""} />
        </div>
        <div>
          <Label htmlFor="endDate">End date</Label>
          <Input id="endDate" name="endDate" type="date" disabled={isCurrent} defaultValue={item?.endDate?.slice(0, 10) ?? ""} />
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm font-medium">
        <input
          type="checkbox"
          name="isCurrent"
          checked={isCurrent}
          onChange={(e) => setIsCurrent(e.target.checked)}
          className="h-4 w-4 accent-[var(--accent)]"
        />
        Current (no end date)
      </label>
      <div className="sm:col-span-2">
        <Label htmlFor="summary">Summary</Label>
        <Textarea id="summary" name="summary" rows={2} defaultValue={item?.summary ?? ""} />
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor="details">Expandable details</Label>
        <Textarea id="details" name="details" rows={4} defaultValue={item?.details ?? ""} />
      </div>
      <div className="sm:col-span-2">
        <Button type="submit">{item ? "Save changes" : "Add timeline item"}</Button>
      </div>
    </form>
  );
}
