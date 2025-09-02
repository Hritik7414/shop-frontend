"use client";
import { useEffect, useMemo, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { fetchBoard, moveTaskOptimistic, revertOptimistic, updateTask, reorderTasks, initRealtime } from '@/store/kanbanSlice';

export default function KanbanPage() {
	const dispatch = useDispatch();
	const { board, tasks, loading } = useSelector(s => s.kanban);
	const [error, setError] = useState(null);

	useEffect(() => {
		dispatch(fetchBoard());
		dispatch(initRealtime());
	}, [dispatch]);

	const columns = board?.columns || [];
	const tasksByColumn = useMemo(() => {
		const map = {};
		for (const c of columns) map[c.id] = [];
		for (const t of tasks) {
			if (!map[t.columnId]) map[t.columnId] = [];
			map[t.columnId].push(t);
		}
		for (const id in map) map[id].sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
		return map;
	}, [columns, tasks]);

	const onDragEnd = useCallback(async (result) => {
		setError(null);
		const { destination, source, draggableId } = result;
		if (!destination) return;
		if (destination.droppableId === source.droppableId && destination.index === source.index) return;

		const taskId = draggableId;
		const toColumnId = destination.droppableId;
		const toPosition = destination.index;

		dispatch(moveTaskOptimistic({ taskId, toColumnId, toPosition }));
		try {
			// Persist exact ordering by sending all positions in the destination column
			const updated = (tasksByColumn[toColumnId] || []).map((t, idx) => ({ _id: t._id, columnId: toColumnId, position: idx }));
			await dispatch(reorderTasks(updated)).unwrap();
		} catch (e) {
			setError('Failed to move task. Reverting.');
			dispatch(revertOptimistic({ taskId }));
		}
	}, [dispatch, tasksByColumn]);

	if (loading) return <div className="animate-pulse text-gray-600">Loading board…</div>;
	if (!board) return (
		<div className="rounded-2xl border border-dashed border-gray-300 p-8 text-center text-gray-600">
			No board found. Create one via <code className="bg-gray-100 px-1 py-0.5 rounded">/api/boards</code>.
		</div>
	);

	return (
		<div>
			<h1 className="text-2xl font-bold mb-4 tracking-tight" aria-live="polite">{board.title}</h1>
			{error && <div role="alert" className="text-red-600 mb-2">{error}</div>}
			<DragDropContext onDragEnd={onDragEnd}>
				<div className="grid grid-cols-1 md:grid-cols-3 gap-6" role="list" aria-label="Kanban Columns">
					{columns.map((col) => (
						<div key={col.id} className="bg-gray-50 rounded-2xl p-4 shadow-sm border border-gray-100" aria-label={`${col.title} column`}>
							<h2 className="font-semibold mb-3 text-gray-800">{col.title}</h2>
							<Droppable droppableId={String(col.id)}>
								{(provided, snapshot) => (
									<div
										ref={provided.innerRef}
										{...provided.droppableProps}
										className={`min-h-24 space-y-2 p-2 rounded-xl transition-colors ${snapshot.isDraggingOver ? 'bg-blue-50' : 'bg-white'}`}
									>
										{(tasksByColumn[col.id] || []).map((task, index) => (
											<Draggable key={String(task._id)} draggableId={String(task._id)} index={index}>
												{(provided, snapshot) => (
													<div
														ref={provided.innerRef}
														{...provided.draggableProps}
														className={`bg-white rounded-xl shadow p-3 border border-gray-100 hover:shadow-md transition ${snapshot.isDragging ? 'ring-2 ring-blue-400' : ''}`}
														role="listitem"
														aria-roledescription="Draggable task"
													>
														<div {...provided.dragHandleProps} className="text-sm font-medium text-gray-900 cursor-grab active:cursor-grabbing select-none">{task.title}</div>
														{task.description && (
															<div className="text-xs text-gray-600">{task.description}</div>
														)}
													</div>
												)}
											</Draggable>
										))}
										{provided.placeholder}
									</div>
								)}
							</Droppable>
						</div>
					))}
				</div>
			</DragDropContext>
		</div>
	);
}


